/* ================================================
   script.js — CareInject
   Author: CareInject Team
   Description: All interactivity for the CareInject application
================================================ */

'use strict';

/* ------------------------------------------------
   DOM References
------------------------------------------------ */
const navbar            = document.getElementById('navbar');
const hamburger         = document.getElementById('hamburger');
const mobileMenu        = document.getElementById('mobileMenu');
const mobileLinks       = mobileMenu.querySelectorAll('a');
const navLinks          = document.querySelectorAll('.nav-links a');

const checkForm         = document.getElementById('checkForm');
const resultArea        = document.getElementById('resultArea');
const resultPlaceholder = document.getElementById('resultPlaceholder');

const nurseForm         = document.getElementById('nurseForm');
const successMessage    = document.getElementById('successMessage');
const preferredTimeInput = document.getElementById('preferredTime');

/* ------------------------------------------------
   Set Minimum Datetime to Now (Request Nurse)
------------------------------------------------ */
(function setMinDatetime() {
    const now    = new Date();
    const offset = now.getTimezoneOffset();
    const localISO = new Date(now.getTime() - offset * 60_000)
        .toISOString()
        .slice(0, 16);
    preferredTimeInput.setAttribute('min', localISO);
})();

/* ------------------------------------------------
   Mobile Menu Toggle
------------------------------------------------ */
hamburger.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile menu when any nav link is clicked
mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
});

function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
}

/* ------------------------------------------------
   Navbar Scroll Effect
------------------------------------------------ */
window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ------------------------------------------------
   Active Nav Link on Scroll
------------------------------------------------ */
const sections = document.querySelectorAll('section[id]');

function highlightActiveNav() {
    const scrollY = window.scrollY + 120;

    sections.forEach(function (section) {
        const top    = section.offsetTop;
        const height = section.offsetHeight;
        const id     = section.getAttribute('id');

        if (scrollY >= top && scrollY < top + height) {
            navLinks.forEach(function (link) {
                const isActive = link.getAttribute('href') === '#' + id;
                link.classList.toggle('active', isActive);
            });
        }
    });
}

window.addEventListener('scroll', highlightActiveNav, { passive: true });

/* ------------------------------------------------
   Scroll Reveal via IntersectionObserver
------------------------------------------------ */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold:  0.15,
    rootMargin: '0px 0px -40px 0px'
});

revealElements.forEach(function (el) {
    revealObserver.observe(el);
});

/* ------------------------------------------------
   Check Injection Availability Form
------------------------------------------------ */
checkForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name      = document.getElementById('patientName').value.trim();
    const injection = document.getElementById('injectionType').value;
    const hospital  = document.getElementById('hospital').value;

    if (!name || !injection || !hospital) return;

    // Simulate availability (60% available)
    const isAvailable = Math.random() > 0.4;

    // Hide placeholder
    resultPlaceholder.style.display = 'none';

    // Remove any existing result card
    const existingCard = resultArea.querySelector('.result-card');
    if (existingCard) existingCard.remove();

    // Build and inject result card
    resultArea.insertAdjacentHTML('beforeend', buildResultCard(name, injection, hospital, isAvailable));

    // Trigger animation on next frame
    requestAnimationFrame(function () {
        const newCard = resultArea.querySelector('.result-card');
        if (newCard) newCard.classList.add('show');
    });
});

/**
 * Builds the HTML string for the injection result card.
 * @param {string}  name        - Patient name
 * @param {string}  injection   - Selected injection type
 * @param {string}  hospital    - Selected hospital
 * @param {boolean} isAvailable - Whether the injection is in stock
 * @returns {string} HTML string
 */
function buildResultCard(name, injection, hospital, isAvailable) {
    const statusClass = isAvailable ? 'available'       : 'unavailable';
    const statusText  = isAvailable ? 'Available'       : 'Not Available';
    const statusIcon  = isAvailable ? 'fa-circle-check' : 'fa-circle-xmark';
    const extraRow    = isAvailable
        ? '<div class="result-row"><span class="label">Estimated Wait</span><span class="value">15–30 minutes</span></div>'
        : '<div class="result-row"><span class="label">Next Restock</span><span class="value">Within 3–5 days</span></div>';

    return (
        '<div class="result-card ' + statusClass + '">' +
            '<div class="result-status">' +
                '<i class="fa-solid ' + statusIcon + '"></i>' +
                statusText +
            '</div>' +
            '<div class="result-details">' +
                '<div class="result-row"><span class="label">Patient</span><span class="value">'   + escapeHTML(name)      + '</span></div>' +
                '<div class="result-row"><span class="label">Injection</span><span class="value">' + escapeHTML(injection) + '</span></div>' +
                '<div class="result-row"><span class="label">Hospital</span><span class="value">'  + escapeHTML(hospital)  + '</span></div>' +
                extraRow +
            '</div>' +
        '</div>'
    );
}

/* ------------------------------------------------
   Request Nurse Form
------------------------------------------------ */
nurseForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name    = document.getElementById('nurseName').value.trim();
    const address = document.getElementById('address').value.trim();
    const time    = document.getElementById('preferredTime').value;

    if (!name || !address || !time) return;

    // Restart animation by forcing reflow
    successMessage.classList.remove('show');
    void successMessage.offsetWidth;
    successMessage.classList.add('show');

    nurseForm.reset();

    // Auto-hide after 6 seconds
    setTimeout(function () {
        successMessage.classList.remove('show');
    }, 6000);
});

/* ------------------------------------------------
   Utility: Escape HTML to prevent XSS
------------------------------------------------ */
/**
 * Safely escapes a string for insertion into HTML.
 * @param {string} str - Raw user input
 * @returns {string} HTML-escaped string
 */
function escapeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}
