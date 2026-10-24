export const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;
export const dateTime = (value) => value ? new Date(value).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" }) : "—";
