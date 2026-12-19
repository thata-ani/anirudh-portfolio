/**
 * CONNECTION — the final chapter, earned.
 *
 * The visitor has already experienced how Anirudh thinks. So the ending isn't a
 * contact form — it asks whether it resonated. First an appreciation (a
 * lightweight, real acknowledgment), then the earned final action: a real
 * conversation. Experienced → appreciated → connected.
 */
import { playCue, haptic } from "./sound.js";
import { sendLike, hasLiked } from "./analytics.js";

export function initContact() {
  const section = document.getElementById("contact");
  if (!section) return;
  const ping = document.getElementById("contact-ping");
  const like = document.getElementById("appreciate-btn");

  // Arrival: one subtle settling beat.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { section.classList.add("is-arrived"); io.disconnect(); } }),
      { threshold: 0.4 }
    );
    io.observe(section);
  }

  // A returning visitor who already appreciated sees that state preserved.
  if (like && hasLiked()) {
    section.setAttribute("data-state", "appreciated");
    like.setAttribute("aria-pressed", "true");
  }

  // Appreciation — meaningful, lightweight, recorded once per visitor.
  if (like) {
    like.addEventListener("click", () => {
      if (like.getAttribute("aria-pressed") === "true") return;
      like.setAttribute("aria-pressed", "true");
      section.setAttribute("data-state", "appreciated");
      playCue("on");
      haptic(12);
      sendLike();
    });
  }

  // Open webmail in a separate tab so the portfolio never navigates away.
  const email = "anirudh.thata@gmail.com";
  const compose = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email) + "&su=" + encodeURIComponent("Let's connect");
  section.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
    link.href = compose;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("data-explain", "Opens Gmail in a new tab");
    link.addEventListener("click", () => {
      playCue("response");
      haptic(16);
      if (ping) ping.textContent = "Use Gmail or copy my email address.";
    });
  });

  // A reliable alternative for visitors using another mail provider.
  const links = section.querySelector(".contact__links");
  if (links && !section.querySelector("#copy-email")) {
    const copy = document.createElement("button");
    copy.type = "button";
    copy.id = "copy-email";
    copy.textContent = "Copy email";
    copy.style.cssText = "font:inherit;color:inherit;background:none;border:0;border-bottom:1px solid currentColor;padding:0;cursor:pointer;";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        if (ping) ping.textContent = "Email copied.";
      } catch (error) {
        if (ping) ping.textContent = email;
      }
    });
    links.append(copy);
  }
}
