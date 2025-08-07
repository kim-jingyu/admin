// src/config.js
export const SERVER_DOMAIN = process.env.REACT_APP_SERVER_DOMAIN;
export const ADMIN_SERVER_DOMAIN = process.env.REACT_APP_ADMIN_SERVER_DOMAIN;
export const STORE_DOMAIN = process.env.REACT_APP_STORE_DOMAIN ?? "https://39fashion.jp";
export const SIZE_ATTRIBUTE_ID = Number(process.env.REACT_APP_SIZE_ATTRIBUTE_ID);
export const COLOR_ATTRIBUTE_ID = Number(process.env.REACT_APP_COLOR_ATTRIBUTE_ID);

// console.log('!!!!!', SERVER_DOMAIN, ADMIN_SERVER_DOMAIN, STORE_DOMAIN)