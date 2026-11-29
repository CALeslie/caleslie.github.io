// Project card image zoom (CSS in css/projects.css).
// While the mouse is over a card image, the zoom is centered on the cursor.
// Once the mouse leaves and the zoom-out finishes, the focal point is reset.
(function () {
    function cardImage(target) {
        return target && target.closest ? target.closest("#projects .card-img-top") : null;
    }

    document.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var img = cardImage(e.target);
        if (!img) return;
        // Measure against the unscaled container, not the zoomed image.
        var box = (img.closest(".card-head") || img.parentElement).getBoundingClientRect();
        var x = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1) * 100;
        var y = Math.min(Math.max((e.clientY - box.top) / box.height, 0), 1) * 100;
        img.style.transformOrigin = x + "% " + y + "%";
    });

    // Keep the focal point during the zoom-out so the image doesn't jump,
    // then return it to the default (center).
    function resetIfIdle(img) {
        if (!img.matches(":hover")) img.style.transformOrigin = "";
    }

    document.addEventListener("transitionend", function (e) {
        var img = cardImage(e.target);
        if (img && e.target === img && e.propertyName === "transform") resetIfIdle(img);
    });

    // Fallback in case transitionend doesn't fire (e.g. a background tab):
    // reset once the zoom-out has had time to finish.
    document.addEventListener("pointerout", function (e) {
        var img = cardImage(e.target);
        if (!img || img.contains(e.relatedTarget)) return;
        var seconds = parseFloat(getComputedStyle(img).transitionDuration) || 0;
        setTimeout(function () { resetIfIdle(img); }, seconds * 1000 + 50);
    });
})();
