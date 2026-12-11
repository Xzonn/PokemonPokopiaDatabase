"use client";

import { AnchorHTMLAttributes, FC, createContext, forwardRef, useContext } from "react";

export const PathnameContext = createContext("");

type CustomLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export const Link: FC<CustomLinkProps> = forwardRef<HTMLAnchorElement, CustomLinkProps>(
  ({ href, children, ...rest }, ref) => {
    const pathname = useContext(PathnameContext);

    if (href.startsWith("https://")) {
      return (
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={href}
          {...rest}
          ref={ref}
        >
          {children}
        </a>
      );
    }

    const current = decodeURIComponent(pathname);

    if (decodeURIComponent(href) === current) {
      return (
        <span
          aria-current="page"
          {...rest}
        >
          {children}
        </span>
      );
    }

    return (
      <a
        ref={ref}
        href={href}
        {...rest}
      >
        {children}
      </a>
    );
  },
);
Link.displayName = "Link";
