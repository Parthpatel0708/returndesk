const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const formatDateTime = (value: string) => dateTime.format(new Date(value));
export const formatDate = (value: string) => date.format(new Date(value));
export const formatMoney = (value: number) => rupees.format(value);
