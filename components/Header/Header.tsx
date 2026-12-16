import styles from "./Header.module.css";
import { IconButton } from "@chakra-ui/button";
import { ArrowRightIcon, HamburgerIcon } from "@chakra-ui/icons";
import { useDisclosure } from "@chakra-ui/hooks";
import HeaderMenu from "./HeaderMenu";
import { getPageName, usePageContext } from "@/pages/_app";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/router";

// Shown in the header on wide screens (the drawer menu is used on phones)
const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/gallery" },
  { label: "Sax", href: "/sax" },
  { label: "Blog", href: "/blog" },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
];

export default function Header(): JSX.Element {
  const { pageId } = usePageContext();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { pathname } = useRouter();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <>
      <div className={styles.parent}>
        <Link href="/" className={styles.logo}>
          Yumi Narita
        </Link>
        <div className={styles.subLogo}>ART・JAZZ・LESSON</div>
        <nav className={styles.desktopNav}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                styles.navLink,
                isActive(item.href) && styles.navLinkActive,
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.mobileMenu}>
          <button
            className={styles.menuButton}
            type="submit"
            onClick={isOpen ? onClose : onOpen}
          >
            <div
              className={styles.animation}
              style={{ opacity: isOpen ? "0" : "100" }}
            >
              <HamburgerIcon
                fontSize={"x-large"}
                color={"#555"}
                margin={"8px"}
              />
            </div>
            <div
              className={clsx(styles.animation, styles.rightArrow)}
              style={{ opacity: isOpen ? "100" : "0" }}
            >
              <ArrowRightIcon
                fontSize={"x-large"}
                color={"#555"}
                margin={"8px"}
              />
            </div>
          </button>
        </div>
        <HeaderMenu isOpen={isOpen} onClose={onClose} />
      </div>
      <div className={styles.extraHeader}>
        <div className={styles.extraContent}>{getPageName(pageId)}</div>
      </div>
    </>
  );
}
