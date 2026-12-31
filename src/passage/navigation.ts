import { element as $ } from './elements.ts';
import { capture } from '../scripts/analytics.ts';
import { scrollPosition } from './scroll-position.ts';
import { sceneOptions } from './scene-options.ts';

const stops = sceneOptions.options.section;
const homeTitle = document.title;
const journey = $('#journey'),
    reader = $('article');
const sections = stops.map((stop) => $('#' + stop));
const bio = $('.bio'),
    prompt = $('.scroll');
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const mobile = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');

const guide = $<HTMLDialogElement>('#guide');

function updateHome(view: ReturnType<typeof scrollPosition>) {
    document.body.classList.toggle('at-sea', view.atSea);
    if (bio.style.opacity !== view.bio) bio.style.opacity = view.bio;
    if (prompt.style.opacity !== view.prompt) prompt.style.opacity = view.prompt;
    if (sections[0].inert !== view.inert) sections[0].inert = view.inert;
}

function selectedPost() {
    if (!location.hash.startsWith('#blog/')) return null;
    const post = document.getElementById('post-' + location.hash.slice(6));
    return post instanceof HTMLTemplateElement ? post : null;
}

function ordinaryClick(event: MouseEvent) {
    return (
        !event.defaultPrevented &&
        event.button === 0 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.shiftKey
    );
}

function openPost(link: HTMLAnchorElement, slug: string, event: MouseEvent) {
    const section = link.closest('section');
    if (!section) return;
    event.preventDefault();
    capture('blog_post_opened', { post_slug: slug, from_section: section.id });
    history.replaceState(history.state, '', '#' + section.id);
    location.hash = 'blog/' + slug;
}

function followLink(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    // The lighthouse link carries the full crossing for copied links and new tabs.
    const a = event.target.closest<HTMLAnchorElement>('a[href^="#"], a[data-slug], #cameoEntry a');

    if (!a || !ordinaryClick(event)) return;
    if (a.dataset.slug !== undefined) {
        openPost(a, a.dataset.slug, event);
    } else if (reader.hidden && stops.includes(a.hash.slice(1))) {
        event.preventDefault();
        scrollToStop(a.hash);
    }
}

function scrollToStop(hash: string) {
    if (guide.open) guide.close();
    if (location.hash !== hash) history.pushState(history.state, '', hash);
    $(hash).scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
}

interface Handlers {
    ensureScene: () => void;
    requestPaint: () => void;
    syncControls: () => void;
}

export class Navigation {
    private handlers: Handlers;
    private tops?: number[];
    private cached?: { height: number; position: { progress: number; shade: number } };
    stop = '';
    constructor(handlers: Handlers) {
        this.handlers = handlers;
        document.addEventListener('click', followLink);
        window.addEventListener('scroll', this.refresh, { passive: true });
        window.addEventListener('resize', this.remeasure);
        reduce.addEventListener('change', this.remeasure);
        const observer = new ResizeObserver(this.remeasure);
        sections.forEach((section) => observer.observe(section, { box: 'border-box' }));
    }

    private refresh = () => {
        this.cached = undefined;
        this.handlers.requestPaint();
    };

    private remeasure = () => {
        this.tops = undefined;
        this.refresh();
    };

    private active(stop: string) {
        if (stop === this.stop) return;
        this.stop = stop;
        this.handlers.syncControls();
        links.forEach((a, i) =>
            stops[i] === stop ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')
        );
    }

    route() {
        if (guide.open) guide.close();
        const post = selectedPost();
        const back = post?.dataset.type === 'talk' ? 'talks' : 'writing';
        document.body.classList.toggle('is-reading', !!post);
        document.body.classList.remove('at-sea');
        document.title = post ? post.dataset.title + ' • ' + homeTitle : homeTitle;
        journey.hidden = !!post;
        reader.hidden = !post;
        reader.replaceChildren();
        if (post) {
            reader.append(post.content.cloneNode(true));
            this.active(back);
            window.scrollTo(0, 0);
        } else {
            const stop = stops.find((s) => location.hash === '#' + s) || 'home';
            this.handlers.ensureScene();
            $('#' + stop).scrollIntoView();
            this.active(stop);
            this.remeasure();
        }
    }

    jump(section: string) {
        if (guide.open) guide.close();
        const hash = '#' + section;
        if (location.hash !== hash) history.replaceState(history.state, '', hash);
        if (journey.hidden) this.route();
        $('#' + section).scrollIntoView({ behavior: 'instant' });
        this.active(section);
        this.refresh();
    }

    position(sceneHeight: number) {
        if (this.cached?.height === sceneHeight) return this.cached.position;
        const offset = window.scrollY;
        const tops = (this.tops ??= sections.map((section) => section.offsetTop));
        const view = scrollPosition(tops, offset, sceneHeight);
        if (mobile.matches) {
            for (let i = 1; i < sections.length; i++)
                sections[i].style.setProperty('--view-top', offset - tops[i] + 'px');
        }
        this.active(stops[view.index]);
        updateHome(view);

        const position = { progress: reduce.matches ? view.index : view.progress, shade: view.shade };
        this.cached = { height: sceneHeight, position };
        return position;
    }
}
export const viewport = { journey, mobile, reduce };
