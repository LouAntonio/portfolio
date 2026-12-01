'use strict';

// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }

// VARS

// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");
// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });
// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");
// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");


// testimonial modal
const testimonialsModalFunc = function () {
	modalContainer.classList.toggle("active");
	overlay.classList.toggle("active");
}

// add click event to all modal items
for (let i = 0; i < testimonialsItem.length; i++) {
	
	testimonialsItem[i].addEventListener("click", function () {
		
		modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
		modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
		modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
		modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;
		
		testimonialsModalFunc();
		
	});
	
}

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
	selectItems[i].addEventListener("click", function () {
		
		let selectedValue = this.innerText.toLowerCase();
		selectValue.innerText = this.innerText;
		elementToggleFunc(select);
		filterFunc(selectedValue);
		
	});
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {
	
	for (let i = 0; i < filterItems.length; i++) {
		
		if (selectedValue === "all") {
			filterItems[i].classList.add("active");
		} else if (selectedValue === filterItems[i].dataset.category) {
			filterItems[i].classList.add("active");
		} else {
			filterItems[i].classList.remove("active");
		}
		
	}
	
}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {
	
	filterBtn[i].addEventListener("click", function () {
		
		let selectedValue = this.innerText.toLowerCase();
		selectValue.innerText = this.innerText;
		filterFunc(selectedValue);
		
		lastClickedBtn.classList.remove("active");
		this.classList.add("active");
		lastClickedBtn = this;
		
	});
	
}


// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
for (let i = 0; i < navigationLinks.length; i++) {
	navigationLinks[i].addEventListener("click", function () {
		
		for (let i = 0; i < pages.length; i++) {
			if (this.innerHTML.toLowerCase() === pages[i].dataset.page) {
				pages[i].classList.add("active");
				navigationLinks[i].classList.add("active");
				window.scrollTo(0, 0);
			} else {
				pages[i].classList.remove("active");
				navigationLinks[i].classList.remove("active");
			}
		}
		
	});
}

/* ------------------------------------------------------------------ *
 * CONTACT FORM
 * Envia os dados para a função serverless /api/contact (Resend).
 * Feedback ao utilizador via react-hot-toast (assets/js/toast.js).
 * ------------------------------------------------------------------ */

const contactForms = document.querySelectorAll("[data-form]");
const pageLang = document.documentElement.lang === "en" ? "en" : "pt";

const contactMessages = {
	pt: {
		invalid: "Preencha o nome, o email e a mensagem.",
		sending: "A enviar…",
		success: "Mensagem enviada com sucesso!",
		error: "Não foi possível enviar a mensagem. Tente novamente.",
	},
	en: {
		invalid: "Please fill in your name, email and message.",
		sending: "Sending…",
		success: "Your message has been sent successfully!",
		error: "We couldn't send your message. Please try again.",
	},
};

const contactText = contactMessages[pageLang];

// Toast de emergência: só usado se o módulo react-hot-toast não carregar.
const fallbackToast = function (type, message) {
	const el = document.createElement("div");
	el.textContent = message;
	el.setAttribute("role", "status");
	Object.assign(el.style, {
		position: "fixed",
		top: "16px",
		right: "16px",
		zIndex: "9999",
		maxWidth: "360px",
		padding: "12px 16px",
		borderRadius: "12px",
		fontFamily: "'Poppins', sans-serif",
		fontSize: "14px",
		lineHeight: "1.5",
		color: "hsl(0, 0%, 98%)",
		background: "hsl(240, 2%, 12%)",
		border: "1px solid hsl(240, 1%, 22%)",
		borderLeft: "3px solid " + (type === "error" ? "hsl(0, 43%, 51%)" : "hsl(45, 54%, 58%)"),
		boxShadow: "0 12px 30px hsla(0, 0%, 0%, 0.45)",
		opacity: "0",
		transform: "translateY(-8px)",
		transition: "opacity 200ms ease, transform 200ms ease",
	});

	document.body.appendChild(el);
	requestAnimationFrame(function () {
		el.style.opacity = "1";
		el.style.transform = "translateY(0)";
	});

	setTimeout(function () {
		el.style.opacity = "0";
		setTimeout(function () { el.remove(); }, 250);
	}, 4200);
};

const notify = function (type, message) {
	const toastApi = window.louToast;

	if (toastApi && typeof toastApi[type] === "function") {
		toastApi[type](message);
		return;
	}

	fallbackToast(type, message);
};

// Ativa/desativa o botão de envio consoante a validade do formulário.
const syncFormButton = function (form) {
	const button = form.querySelector("[data-form-btn]");
	if (!button) return;

	if (form.checkValidity()) {
		button.removeAttribute("disabled");
	} else {
		button.setAttribute("disabled", "");
	}
};

const handleContactSubmit = async function (event) {
	event.preventDefault();

	const form = event.currentTarget;
	const button = form.querySelector("[data-form-btn]");
	const label = button ? button.querySelector("span") : null;
	const originalLabel = label ? label.textContent : "";
	const data = new FormData(form);

	const name = String(data.get("fullname") || "").trim();
	const email = String(data.get("email") || "").trim();
	const message = String(data.get("message") || "").trim();

	if (!name || !email || !message) {
		notify("error", contactText.invalid);
		return;
	}

	if (button) button.setAttribute("disabled", "");
	if (label) label.textContent = contactText.sending;
	form.setAttribute("aria-busy", "true");

	try {
		const response = await fetch("/api/contact", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				name: name,
				email: email,
				message: message,
				lang: pageLang,
			}),
		});

		const result = await response.json().catch(function () { return {}; });

		if (!response.ok) {
			notify("error", (result && result.error) || contactText.error);
			return;
		}

		notify("success", contactText.success);
		form.reset();
	} catch (error) {
		console.error("Contact form error:", error);
		notify("error", contactText.error);
	} finally {
		form.removeAttribute("aria-busy");
		if (label) label.textContent = originalLabel;
		syncFormButton(form);
	}
};

for (let i = 0; i < contactForms.length; i++) {
	const contactForm = contactForms[i];
	contactForm.addEventListener("submit", handleContactSubmit);
	contactForm.addEventListener("input", function () { syncFormButton(contactForm); });
}
