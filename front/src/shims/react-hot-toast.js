import React from "react";

const logToast = (type, message) => {
  if (typeof console === "undefined") return;
  const label = type ? `[toast:${type}]` : "[toast]";
  console.info(label, message);
};

const baseToast = (message) => {
  logToast("info", message);
  return Date.now();
};

const toast = Object.assign(baseToast, {
  success(message) {
    logToast("success", message);
    return Date.now();
  },
  error(message) {
    logToast("error", message);
    return Date.now();
  },
  loading(message) {
    logToast("loading", message);
    return Date.now();
  },
  dismiss() {},
  remove() {},
});

export const Toaster = () => null;

export default toast;
