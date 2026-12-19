/** Contact form and appreciation. No navigation or page reset on contact. */
import { playCue, haptic } from "./sound.js";
import { sendLike, hasLiked } from "./analytics.js";

export function initContact() {
  const section = document.getElementById("contact");
  if (!section) return;
  const cta = document.getElementById("contact-cta");
  const ping = document.getElementById("contact-ping");
  const like = document.getElementById("appreciate-btn");
  const links = section.querySelector(".contact__links");
  const email = "anirudh.thata@gmail.com";

  // Preserve arrival and appreciation behavior.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { section.classList.add("is-arrived"); io.disconnect(); }
    }), { threshold: 0.4 });
    io.observe(section);
  }
  if (like && hasLiked()) {
    section.setAttribute("data-state", "appreciated");
    like.setAttribute("aria-pressed", "true");
  }
  if (like) like.addEventListener("click", () => {
    if (like.getAttribute("aria-pressed") === "true") return;
    like.setAttribute("aria-pressed", "true");
    section.setAttribute("data-state", "appreciated");
    playCue("on"); haptic(12); sendLike();
  });
  if (!cta || !links) return;

  const style = document.createElement("style");
  style.textContent = `
    #contact .contact__connect:has(#contact-form:not([hidden])) { width:100%; }
    #contact-form[hidden] { display:none !important; }
    #contact-form { box-sizing:border-box; width:min(100%, 560px); margin:12px auto 18px; padding:24px 0 12px; border-top:1px solid #c6c6c4; text-align:left; color:#171717; }
    #contact-form .cf-row { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
    #contact-form label { display:flex; flex-direction:column; gap:7px; margin-bottom:16px; font-size:14px; font-weight:500; letter-spacing:0; }
    #contact-form input:not([type=hidden]), #contact-form textarea { box-sizing:border-box; width:100%; min-width:0; color:#171717; background:#fafaf9; border:1px solid #b5b5b2; border-radius:6px; padding:12px 14px; font:inherit; font-size:16px; letter-spacing:0; }
    #contact-form textarea { resize:vertical; min-height:124px; }
    #contact-form input:focus, #contact-form textarea:focus { outline:2px solid #303030; outline-offset:2px; }
    #contact-form .cf-actions { display:flex; align-items:center; gap:18px; flex-wrap:wrap; }
    #contact-form .cf-note, #contact-form .cf-status { font-size:13px; line-height:1.5; letter-spacing:0; color:#555; margin:10px 0 0; }
    #contact-form .cf-status:not(:empty) { color:#171717; font-weight:500; }
    #contact-form .cf-honey { position:absolute; left:-10000px; width:1px; height:1px; overflow:hidden; }
    #contact-form button:disabled { opacity:.6; cursor:wait; }
    #contact-form .cf-close, #contact .cf-copy { color:inherit; font:inherit; background:none; border:0; text-decoration:underline; text-underline-offset:3px; cursor:pointer; padding:6px; }
    @media(max-width:600px) { #contact-form .cf-row { grid-template-columns:1fr; gap:0; } }
  `;
  document.head.append(style);

  const form = document.createElement("form");
  form.id = "contact-form";
  form.hidden = true;
  form.setAttribute("aria-label", "Send Anirudh a message");
  form.innerHTML = `
    <div class="cf-row">
      <label>Name <input name="name" autocomplete="name" required maxlength="100"></label>
      <label>Company (optional) <input name="company" autocomplete="organization" maxlength="150"></label>
    </div>
    <label>Email <input name="email" type="email" autocomplete="email" required maxlength="254"></label>
    <label>Subject <input name="subject" required maxlength="160"></label>
    <label>Message <textarea name="message" rows="4" required maxlength="5000"></textarea></label>
    <div class="cf-honey" aria-hidden="true"><input name="_honey" tabindex="-1" autocomplete="off"></div>
    <div class="cf-actions">
      <button type="submit" class="btn btn--primary">Send message</button>
      <button type="button" class="cf-close">Cancel</button>
    </div>
    <p class="cf-note">Your message is sent to Anirudh via FormSubmit.</p>
    <p class="cf-status" role="status" aria-live="polite"></p>
  `;
  cta.insertAdjacentElement("afterend", form);
  const status = form.querySelector(".cf-status");
  const send = form.querySelector('button[type="submit"]');
  const close = form.querySelector(".cf-close");
  const emailLink = links.querySelector('a[href^="mailto:"]');
  const triggers = [cta, emailLink].filter(Boolean);
  const navLinks = [...document.querySelectorAll('a[href="#contact"]')].filter(a => !section.contains(a));
  function reveal(focus) {
    form.hidden = false;
    triggers.forEach(a => a.setAttribute("aria-expanded", "true"));
    if (ping) ping.textContent = "";
    playCue("response"); haptic(16);
    if (focus) {
      form.querySelector('input[name="name"]').focus({ preventScroll:true });
      form.scrollIntoView({ behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'nearest' });
    }
  }
  triggers.forEach(link => {
    link.href = "#contact-form";
    link.removeAttribute("target");
    link.removeAttribute("rel");
    link.removeAttribute("data-explain");
    link.setAttribute("aria-controls", form.id);
    link.setAttribute("aria-expanded", "false");
    link.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation(); reveal(true);
    });
  });
  navLinks.forEach(link => link.addEventListener("click", () => reveal(false), { capture:true }));
  close.addEventListener("click", () => {
    form.hidden = true;
    triggers.forEach(a => a.setAttribute("aria-expanded", "false"));
    cta.focus();
  });

  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "cf-copy";
  copy.textContent = "Copy email";
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(email); if (ping) ping.textContent = "Email copied."; }
    catch { if (ping) ping.textContent = email; }
  });
  links.append(copy);
  if (ping) ping.textContent = "";

  // GitHub Pages is static. FormSubmit relays the message without leaving the site.
  // The recipient must confirm the first activation email before delivery is enabled.
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (send.disabled || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;
    if (!data.name.trim() || !data.subject.trim() || !data.message.trim()) {
      status.textContent = "Please complete the name, subject and message.";
      return;
    }
    send.disabled = true;
    close.disabled = true;
    send.textContent = "Sending…";
    status.textContent = "Sending your message…";
    try {
      const r = await fetch("https://formsubmit.co/ajax/" + email, {
        method:"POST",
        headers:{ "Content-Type":"application/json", "Accept":"application/json" },
        body:JSON.stringify({ ...data, _subject:"Portfolio: " + data.subject.trim(), _template:"table", _captcha:"false" }),
        signal:AbortSignal.timeout(20000)
      });
      const result = await r.json();
      const feedback = String(result.message || "");
      if (/activat|confirm|check your email/i.test(feedback)) {
        status.textContent = "Email delivery is awaiting activation. Your message has not been sent yet. You can copy my email below.";
      } else if (r.ok && (result.success === true || result.success === "true")) {
        form.reset();
        status.textContent = "Message sent. Thank you for reaching out!";
        playCue("on"); haptic(12);
      } else {
        throw new Error("Message not accepted");
      }
    } catch {
      status.textContent = "Your message could not be sent. Please try again or copy my email below.";
    } finally {
      send.disabled = false;
      close.disabled = false;
      send.textContent = "Send message";
    }
  });
}
