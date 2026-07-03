const openModalBtn = document.getElementById("openModalBtn");
const modalOverlay = document.getElementById("modalOverlay");
const modalDialog = modalOverlay.querySelector(".modal-dialog");
const closeModalBtn = document.getElementById("closeModalBtn");
const contactForm = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");
const successPanel = document.getElementById("successPanel");
const messageInput = document.getElementById("message");
const messageCounter = document.getElementById("messageCounter");
const fieldErrors = {
  name: document.getElementById("nameError"),
  email: document.getElementById("emailError"),
  subject: document.getElementById("subjectError"),
  message: document.getElementById("messageError"),
};

const formFields = {
  fullName: document.getElementById("fullName"),
  email: document.getElementById("email"),
  subject: document.getElementById("subject"),
  message: messageInput,
};

let activeElementBeforeOpen = null;
let isModalOpen = false;
let isSubmitting = false;

const focusableSelectors = [
  "button:not([disabled])",
  "input:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
];

const getFocusableElements = () => {
  return Array.from(
    modalDialog.querySelectorAll(focusableSelectors.join(",")),
  ).filter((element) => element.offsetParent !== null);
};

const openModal = () => {
  if (isModalOpen) return;
  isModalOpen = true;
  activeElementBeforeOpen = document.activeElement;
  modalOverlay.classList.add("open");
  modalDialog.classList.add("open");
  modalOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  resetFormState();
  setTimeout(() => {
    const focusable = getFocusableElements();
    if (focusable.length) focusable[0].focus();
  }, 150);
};

const closeModal = () => {
  if (!isModalOpen) return;
  isModalOpen = false;
  modalOverlay.classList.remove("open");
  modalDialog.classList.remove("open");
  modalOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  clearValidationMessages();
  hideSuccess();
  if (activeElementBeforeOpen instanceof HTMLElement) {
    activeElementBeforeOpen.focus();
  }
};

const resetFormState = () => {
  contactForm.reset();
  messageCounter.textContent = "0 / 20";
  submitBtn.disabled = false;
  submitBtn.classList.remove("loading");
  isSubmitting = false;
  clearValidationMessages();
  hideSuccess();
};

const clearValidationMessages = () => {
  Object.values(fieldErrors).forEach((errorElement) => {
    errorElement.textContent = "";
  });
};

const hideSuccess = () => {
  successPanel.classList.remove("visible");
};

const showSuccess = () => {
  successPanel.classList.add("visible");
};

const validateEmail = (value) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

const validateForm = () => {
  let isValid = true;
  clearValidationMessages();

  if (!formFields.fullName.value.trim()) {
    fieldErrors.name.textContent = "Please enter your full name.";
    isValid = false;
  }

  if (!formFields.email.value.trim()) {
    fieldErrors.email.textContent = "Email address is required.";
    isValid = false;
  } else if (!validateEmail(formFields.email.value.trim())) {
    fieldErrors.email.textContent = "Enter a valid email address.";
    isValid = false;
  }

  if (!formFields.subject.value.trim()) {
    fieldErrors.subject.textContent = "Please add a subject.";
    isValid = false;
  }

  if (!formFields.message.value.trim()) {
    fieldErrors.message.textContent = "Write a message to tell us more.";
    isValid = false;
  } else if (formFields.message.value.trim().length < 20) {
    fieldErrors.message.textContent =
      "Message should be at least 20 characters.";
    isValid = false;
  }

  return isValid;
};

const handleFormSubmit = async (event) => {
  event.preventDefault();
  if (isSubmitting || !validateForm()) return;

  isSubmitting = true;
  submitBtn.disabled = true;
  submitBtn.classList.add("loading");

  await new Promise((resolve) => setTimeout(resolve, 1100));

  isSubmitting = false;
  submitBtn.disabled = false;
  submitBtn.classList.remove("loading");
  showSuccess();
  contactForm.reset();
  messageCounter.textContent = "0 / 20";
  submitBtn.focus();
};

const handleOverlayClick = (event) => {
  if (event.target === modalOverlay) {
    closeModal();
  }
};

const handleKeyDown = (event) => {
  if (!isModalOpen) return;

  if (event.key === "Escape") {
    event.preventDefault();
    closeModal();
  }

  if (event.key === "Tab") {
    const focusable = getFocusableElements();
    if (focusable.length === 0) return;

    const currentIndex = focusable.indexOf(document.activeElement);
    const nextIndex = event.shiftKey ? currentIndex - 1 : currentIndex + 1;

    if (nextIndex >= focusable.length) {
      event.preventDefault();
      focusable[0].focus();
    }

    if (nextIndex < 0) {
      event.preventDefault();
      focusable[focusable.length - 1].focus();
    }
  }
};

const updateMessageCounter = () => {
  const length = formFields.message.value.length;
  messageCounter.textContent = `${length} / 20`;
};

const attachRippleEffect = (event) => {
  const button = event.currentTarget;
  const circle = document.createElement("span");
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;
  const rect = button.getBoundingClientRect();

  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - rect.left - radius}px`;
  circle.style.top = `${event.clientY - rect.top - radius}px`;
  circle.classList.add("ripple");

  const ripple = button.getElementsByClassName("ripple")[0];
  if (ripple) ripple.remove();

  button.appendChild(circle);
};

const handleButtonMouseDown = (event) => {
  if (event.currentTarget.closest("button")) {
    attachRippleEffect(event);
  }
};

openModalBtn.addEventListener("click", () => {
  openModal();
});

closeModalBtn.addEventListener("click", () => {
  closeModal();
});

modalOverlay.addEventListener("click", handleOverlayClick);

document.addEventListener("keydown", handleKeyDown);

contactForm.addEventListener("submit", handleFormSubmit);

messageInput.addEventListener("input", updateMessageCounter);

[openModalBtn, closeModalBtn, submitBtn].forEach((button) => {
  button.addEventListener("pointerdown", handleButtonMouseDown);
});

window.addEventListener("beforeunload", () => {
  document.body.style.overflow = "";
});
