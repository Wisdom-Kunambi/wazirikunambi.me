import { FaGithub, FaInstagram, FaLinkedin, FaTwitter } from 'react-icons/fa';
import { useContent } from '@/cms/content';

/** Social profiles that have an address, in display order. */
export function useSocialLinks() {
    const { profile } = useContent();
    return [
        { id: 'github', label: 'GitHub', href: profile.github, Icon: FaGithub },
        { id: 'linkedin', label: 'LinkedIn', href: profile.linkedin, Icon: FaLinkedin },
        { id: 'instagram', label: 'Instagram', href: profile.instagram, Icon: FaInstagram },
        { id: 'twitter', label: 'X / Twitter', href: profile.twitter, Icon: FaTwitter },
    ].filter((link) => link.href);
}
