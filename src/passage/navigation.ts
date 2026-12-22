import { element as $ } from './elements.ts';
import { capture } from '../scripts/analytics.ts';
import { clamp, ease } from './easing.ts';

import { sceneOptions } from './scene-options.ts';

const stops = sceneOptions.options.section;
const homeTitle = document.title;
const journey = $('#journey'),
    reader = $('article');
const sections = stops.map((stop) => $('#' + stop));
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const mobile = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');

const guide = $<HTMLDialogElement>('#guide');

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
    history.replaceState(null, '', '#' + section.id);
    location.hash = 'blog/' + slug;
}

function followLink(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const a = event.target.closest<HTMLAnchorElement>('a[href^="#"], a[data-slug]');

    if (!a || !ordinaryClick(event)) return;
    if (a.dataset.slug !== undefined) {
        openPost(a, a.dataset.slug, event);
    } else if (reader.hidden && stops.includes(a.hash.slice(1))) {
        event.preventDefault();
        scrollToStop(a.hash);
    }
}

function scrollToStop(hash: string) {
    if (location.hash !== hash) history.pushState(null, '', hash);
    $(hash).scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
}

interface Handlers {
    ensureScene: () => void;
    requestPaint: () => void;
    syncControls: () => void;
}

export class Navigation {
    private handlers: Handlers;
    stop = '';
    constructor(handlers: Handlers) {
        this.handlers = handlers;
        document.addEventListener('click', followLink);
        reduce.addEventListener('change', handlers.requestPaint);
    }

    private active(stop: string) {
        if (stop === this.stop) return;
        this.stop = stop;
        this.handlers.syncControls();
        links.forEach((a, i) =>
            stops[i] === stop ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')
        );
    }

    route() {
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
            this.handlers.requestPaint();
            if (guide.open) guide.close();
        }
    }

    jump(section: string) {
        if (guide.open) guide.close();
        const hash = '#' + section;
        if (location.hash !== hash) history.replaceState(null, '', hash);
        if (journey.hidden) this.route();
        $('#' + section).scrollIntoView({ behavior: 'instant' });
        this.active(section);
        this.handlers.requestPaint();
    }

    position(sceneHeight: number) {
        const offset = window.scrollY;
        // Keep the scene still while reading a long list, then approach over one screen.
        const tops = sections.map((section) => section.offsetTop);
        let progress = 0;
        for (let i = 1; i < sections.length; i++) {
            const end = tops[i];
            const start = i === 1 ? tops[0] : Math.max(tops[i - 1], end - sceneHeight);
            progress += clamp((offset - start) / Math.max(1, end - start));
            if (mobile.matches) sections[i].style.setProperty('--view-top', offset - end + 'px');
        }
        this.active(stops[Math.round(progress)]);
        const shade = ease((progress - 0.25) * 2.35);
        document.body.classList.toggle('at-sea', progress > 0.37);
        const position = reduce.matches ? Math.round(progress) : progress;
        $('.bio').style.opacity = String(1 - ease((progress - 0.014) * 4.8));
        $('.scroll').style.opacity = String(1 - ease(progress * 4));
        $('#home').inert = progress > 0.22;

        return { progress: position, shade };
    }
}
export const viewport = { journey, mobile, reduce };
