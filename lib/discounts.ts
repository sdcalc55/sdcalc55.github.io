import type { Operation } from "./calculator";

export type Discount = { id: string; name: string; percent: number; note: string; operations?: Operation[]; paired?: boolean };

export const discounts: Discount[] = [
  { id: "veteran", name: "Ветеранам ВОВ", percent: 3, note: "При наличии удостоверения ветерана ВОВ." },
  { id: "svo", name: "Участникам СВО", percent: 3, note: "При наличии удостоверения участника СВО." },
  { id: "pensioner", name: "Пенсионерам", percent: 3, note: "При наличии пенсионного удостоверения." },
  { id: "disability", name: "Инвалидам 1-3 группы", percent: 3, note: "При наличии действующей справки о группе инвалидности (результаты медико-социальной экспертизы — МСЭ)." },
  { id: "large-family", name: "Многодетным семьям", percent: 3, note: "При наличии удостоверения многодетной семьи." },
  { id: "repeat-3", name: "Повторное обращение: 3-4 объекта в одном городе", percent: 3, note: "Продажа/покупка в течение года от трёх до четырёх объектов недвижимости на себя или родственников первой линии при проведении сделок в одном городе и наличии документов, подтверждающих родство (свидетельство о рождении, свидетельство о заключении брака). Степень родства: мать, отец, сын, дочь, муж, жена, родители мужа/жены." },
  { id: "repeat-5", name: "Повторное обращение: от 5 объектов в одном городе", percent: 5, note: "Продажа/покупка в течение года от пяти объектов недвижимости на себя или родственников первой линии при проведении сделок в одном городе и наличии документов, подтверждающих родство (свидетельство о рождении, свидетельство о заключении брака). Степень родства: мать, отец, сын, дочь, муж, жена, родители мужа/жены. Скидка не предоставляется братьям, сёстрам, тётям, дядям, бабушкам, дедушкам и племянникам." },
  { id: "certificate", name: "По сертификатам переселенцев из ДНР, ЛНР и Херсонской области", percent: 10, note: "Только для клиентов-покупателей при расчётах за объект посредством сертификата переселения из ДНР, ЛНР и Херсонской области. Скидки не суммируются с другими скидками.", operations: ["purchase"] },
];

// Discounts reduce the tariff commission, including any tariff minimum.
// Round the payable amount to rubles; derive savings from the same amount.
export function applyDiscount(commission: number, percent: number) {
  const total = Math.round(commission * (100 - percent) / 100 + Number.EPSILON * commission);
  return { total, saving: commission - total };
}

export function applyPairedDiscount(commission: number, previousCommission: number) {
  const currentSaving = applyDiscount(commission, 3).saving;
  const previousSaving = applyDiscount(previousCommission, 3).saving;
  const requestedSaving = currentSaving + previousSaving;
  const saving = Math.min(commission, requestedSaving);
  const total = Math.max(0, commission - saving);
  return { total, saving, currentSaving, previousSaving, capped: requestedSaving > commission };
}
