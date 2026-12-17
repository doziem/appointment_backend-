const { getServicesByIdAndIsActive } = require("../repo/serviceRepository");
const availabilityRepository = require("../repo/availabilityRepository");
const appointmentRepository = require("../repo/appointmentRepository");

const { config } = require("../config");

const { dayOfWeek, addDays, toMinutes, toHHMM } = require("../util/dates");

const TZ = config.timezone;

async function todayLocal() {
  const { rows } = await query(
    `SELECT to_char(now() AT TIME ZONE $1::text, 'YYYY-MM-DD') AS day`,
    [TZ],
  );
  return rows[0].day;
}

async function getAvailableSlots(providerId, service, date) {
  const today = await todayLocal();

  if (date < today) throw new AppError(400, "Date is in the past");
  if (date > addDays(today, config.maxAdvanceDays)) {
    throw new AppError(
      400,
      `Bookings can only be made up to ${config.maxAdvanceDays} days ahead`,
    );
  }

  const { rows: windows } =
    availabilityRepository.getAvailabilityByProviderIdAndDayOfWeek(
      providerId,
      dayOfWeek(date),
    );
  if (!windows.length) return [];

  const { rows: busy } = appointmentRepository.getBusyTimeQuery(
    providerId,
    date,
    TZ,
  );

  const { rows: nowRows } =
    appointmentRepository.getAvailabilityByDateAndTimeQuery(date, TZ);
  const nowMin = Number(nowRows[0].m);
  const busyList = busy.map((b) => ({ s: Number(b.s), e: Number(b.e) }));

  const dur = service.duration_minutes;
  const out = [];
  for (const w of windows) {
    const ws = toMinutes(w.s);
    const we = toMinutes(w.e);
    for (let t = ws; t + dur <= we; t += config.slotStepMinutes) {
      if (t <= nowMin) continue; // already started
      if (busyList.some((b) => t < b.e && t + dur > b.s)) continue;
      out.push(toHHMM(t));
    }
  }
  return out;
}

const appointmentService = {
  createAppointment: async (data) => {
    const { customer, service_id, date, time, notes } = data;

    const [rows] = await getServiceById(service_id);

    if (!rows || rows.length === 0)
      throw new AppError(404, "Service not found");

    const providerId = rows[0].provider_id;

    const service = await getActiveService(providerId, service_id);

    if (!service) throw new AppError(404, "Service not found");

    const slots = await getAvailableSlots(providerId, service, date);
    if (!slots.includes(time))
      throw new AppError(
        409,
        "That time is not available. Please choose another slot.",
      );

    const { rows: ins } = await appointmentRepository.createAppointmentQuery(
      customer.id,
      providerId,
      service.id,
      service.name,
      service.duration_minutes,
      service.price,
      date,
      time,
      TZ,
      notes,
    );
    return getAppointment(ins[0].id);
  },

  getAppointment: async (id) => {
    const [rows] = await appointmentRepository.getAppointmentByIdQuery(id);

    return rows;
  },

  getAppointmentForProviderOrCustomer: async (user, id) => {
    const result = await getAppointment(id);
    const { rows } =
      await appointmentRepository.getAppointmentForProviderOrCustomerQuery(
        result?.provider_id,
      );
    const isCustomer = a && a.customer_id === user.id;
    const isProvider = a && rows[0] && rows[0].user_id === user.id;
    if (!isCustomer && !isProvider)
      throw new AppError(404, "Appointment not found");
    return result;
  },

  listAppointments: async (user, { when, status }) => {
    const where = [];
    const params = [];
    if (user.role === "customer") {
      params.push(user.id);
      where.push(`a.customer_id = $${params.length}`);
    } else {
      params.push(user.id);
      where.push(`p.user_id = $${params.length}`);
    }
    if (status) {
      params.push(status);
      where.push(`a.status = $${params.length}`);
    }
    if (when === "upcoming")
      where.push(`a.status IN ('pending','confirmed') AND a.end_at > now()`);
    if (when === "history")
      where.push(
        `NOT (a.status IN ('pending','confirmed') AND a.end_at > now())`,
      );
    const order = when === "upcoming" ? "ASC" : "DESC";
    const { rows } = await appointmentRepository.listAppointmentsQuery(
      where,
      order,
      params,
    );
    return rows;
  },
  changeAppointmentStatus: async (user, id, action, reason) => {
    const appointment =
      await appointmentRepository.getAppointmentForProviderOrCustomerQuery(
        user,
        id,
      );
    const isProvider = user.role === "provider";
    let next;
    let cancelledBy = null;

    switch (action) {
      case "confirm":
      case "decline":
        if (!isProvider)
          throw new AppError(
            403,
            "Only the provider can confirm or decline a booking",
          );
        if (appointment.status !== "pending")
          throw new AppError(
            409,
            `Only pending bookings can be ${action}d (this one is ${appointment.status})`,
          );
        if (action === "confirm" && appointment.started)
          throw new AppError(409, "This appointment has already started");
        next = action === "confirm" ? "confirmed" : "declined";
        break;
      case "cancel":
        if (!["pending", "confirmed"].includes(appointment.status))
          throw new AppError(
            409,
            `A ${appointment.status} booking cannot be cancelled`,
          );
        if (appointment.started)
          throw new AppError(
            409,
            "This appointment has already started and cannot be cancelled",
          );
        next = "cancelled";
        cancelledBy = isProvider ? "provider" : "customer";
        break;
      case "complete":
        if (!isProvider)
          throw new AppError(
            403,
            "Only the provider can mark an appointment completed",
          );
        if (appointment.status !== "confirmed")
          throw new AppError(
            409,
            "Only confirmed appointments can be completed",
          );
        if (!appointment.started)
          throw new AppError(409, "This appointment has not started yet");
        next = "completed";
        break;
      default:
        throw new AppError(400, "Unknown action");
    }

    const { rowCount } =
      await appointmentRepository.updateAppointmentStatusQuery(
        next,
        cancelledBy,
        reason,
        id,
        appointment.status,
      );
    if (!rowCount)
      throw new AppError(
        409,
        "This booking was just changed by someone else. Please refresh.",
      );
    return getAppointment(id);
  },
};

module.exports = appointmentService;
