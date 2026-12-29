/* ==================================
   FLUID RIGHT-ANCHORED NAVIGATION
================================== */

const navbar = document.querySelector(".navbar");
const logo = navbar?.querySelector(".logo");
const navLinks = navbar?.querySelector(".nav-links");

let ticking = false;

function updateNavbar() {
    if (!navbar || !logo || !navLinks) return;

    // Keep mobile navigation fully expanded.
    if (window.innerWidth <= 768) {
        navbar.style.removeProperty("--nav-width");
        navbar.style.removeProperty("--logo-width");
        navbar.style.setProperty("--scroll-progress", "0");
        return;
    }

    // Calculate progress across the entire page.
    const scrollableHeight = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0
    );

    const progress = scrollableHeight > 0
        ? Math.min(Math.max(window.scrollY / scrollableHeight, 0), 1)
        : 0;

    // Match the CSS right-side positioning.
    const rightMargin = 40;

    // Full navbar width.
    const expandedWidth = Math.min(
        window.innerWidth - rightMargin * 2,
        1200
    );

    // Measure the actual content widths.
    const logoWidth = logo.scrollWidth;
    const linksWidth = navLinks.scrollWidth;

    // Account for navbar padding, gap, and borders.
    const horizontalPadding = 48;
    const contentGap = 24;
    const borders = 2;

    // Never contract smaller than the content.
    const compactWidth =
        logoWidth +
        linksWidth +
        horizontalPadding +
        contentGap +
        borders;

    // Smoothly interpolate navbar width.
    const currentWidth =
        expandedWidth -
        (expandedWidth - compactWidth) * progress;

    // Update CSS variables.
    navbar.style.setProperty(
        "--nav-width",
        `${Math.max(compactWidth, currentWidth)}px`
    );

    navbar.style.setProperty(
        "--scroll-progress",
        String(progress)
    );

    // Remove the old logo compression variable.
    navbar.style.removeProperty("--logo-width");
}

function requestNavbarUpdate() {
    if (ticking) return;

    ticking = true;

    window.requestAnimationFrame(() => {
        updateNavbar();
        ticking = false;
    });
}

window.addEventListener(
    "scroll",
    requestNavbarUpdate,
    { passive: true }
);

window.addEventListener(
    "resize",
    requestNavbarUpdate
);

window.addEventListener(
    "load",
    requestNavbarUpdate
);

updateNavbar();


/* ==================================
   EXPANDABLE CONTACT FORM
================================== */

const contactExpandable =
    document.getElementById("contactExpandable");

const contactToggle =
    document.getElementById("contactToggle");

const contactFormPanel =
    document.getElementById("contactFormPanel");

if (contactExpandable && contactToggle && contactFormPanel) {

    // Ensure initial accessibility state is correct.
    contactFormPanel.inert =
        !contactExpandable.classList.contains("open");

    contactToggle.addEventListener("click", () => {

        const isOpen =
            contactExpandable.classList.toggle("open");

        contactToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        contactFormPanel.inert = !isOpen;
    });
}
/* ==================================
   CONTACT FORM AJAX SUBMISSION
================================== */

const portfolioContactForm =
    document.getElementById("portfolioContactForm");

const contactStatus =
    document.getElementById("contactStatus");

if (portfolioContactForm && contactStatus) {

    const submitButton =
        portfolioContactForm.querySelector(
            'button[type="submit"]'
        );

    portfolioContactForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (!portfolioContactForm.reportValidity()) {
                return;
            }

            submitButton.disabled = true;
            submitButton.textContent = "Sending...";

            contactStatus.hidden = true;
            contactStatus.className = "contact-status";
            contactStatus.textContent = "";

            try {

                const response = await fetch(
                    portfolioContactForm.action,
                    {
                        method: "POST",
                        body: new FormData(portfolioContactForm),
                        headers: {
                            "Accept": "application/json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Submission failed");
                }

                // Confirm successful submission
                contactStatus.textContent =
                    "✓ Message Submitted Successfully";

                contactStatus.classList.add("success");
                contactStatus.hidden = false;

                // Clear submitted fields
                portfolioContactForm.reset();

            } catch (error) {

                contactStatus.textContent =
                    "Unable to send your message. Please try again.";

                contactStatus.classList.add("error");
                contactStatus.hidden = false;

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = "Send Message";

            }

        }
    );
}