import { getImage } from 'astro:assets';
import profileImage from '../assets/shane-profile.jpeg';

export { profileImage };

export async function socialImageUrl(src) {
    const optimized = await getImage({
        src,
        width: 1200,
        height: 630,
        fit: 'cover',
    });

    return new URL(optimized.src, import.meta.env.SITE).toString();
}
