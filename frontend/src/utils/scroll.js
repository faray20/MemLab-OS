// On narrow screens the form sits above the result, so bring the result into view.
export function scrollToResult(element) {
    if (!element?.scrollIntoView || typeof window.matchMedia !== 'function')
        return;
    if (window.matchMedia('(max-width: 1024px)').matches)
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
