// react-hot-toast montado como "ilha" React.
// O site é estático (sem build step), por isso React, ReactDOM e react-hot-toast
// são carregados via import map (ver <head> do HTML) a partir do esm.sh.
import React from "react";
import { createRoot } from "react-dom/client";
import toast, { Toaster } from "react-hot-toast";

const SURFACE = "hsl(240, 2%, 12%)";
const SURFACE_MUTED = "hsl(0, 0%, 7%)";
const BORDER = "hsl(240, 1%, 22%)";
const GOLD = "hsl(45, 54%, 58%)";
const DANGER = "hsl(0, 43%, 51%)";

const toastOptions = {
	duration: 4500,
	position: "top-right",
	style: {
		background: SURFACE,
		color: "hsl(0, 0%, 98%)",
		border: `1px solid ${BORDER}`,
		borderRadius: "12px",
		boxShadow: "0 12px 30px hsla(0, 0%, 0%, 0.45)",
		fontFamily: "'Poppins', sans-serif",
		fontSize: "14px",
		lineHeight: "1.5",
		maxWidth: "360px",
		padding: "12px 16px",
	},
	success: {
		iconTheme: { primary: GOLD, secondary: SURFACE_MUTED },
	},
	error: {
		iconTheme: { primary: DANGER, secondary: "hsl(0, 0%, 98%)" },
	},
};

// Container próprio para o <Toaster /> (não interfere com o layout do site).
const toastRoot = document.createElement("div");
toastRoot.id = "toast-root";
document.body.appendChild(toastRoot);

createRoot(toastRoot).render(
	React.createElement(Toaster, { toastOptions, removeDelay: 150 })
);

// API simples consumida pelo assets/js/script.js (script clássico).
// Cada toast substitui o anterior para não acumular mensagens no ecrã.
window.louToast = {
	success: (message) => {
		toast.dismiss();
		toast.success(message);
	},
	error: (message) => {
		toast.dismiss();
		toast.error(message);
	},
	dismiss: () => toast.dismiss(),
};
