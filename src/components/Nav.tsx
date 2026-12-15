"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Globe,
  Network,
  Home,
  Package,
  Star,
  UserRound,
} from "lucide-react";
import { SPRING_SOFT } from "@/lib/motion";
import GlassLens from "./GlassLens";

const items = [
  { href: "/", label: "首页", icon: Home },
  { href: "/blog", label: "文章", icon: Package },
  { href: "/ds", label: "数据结构", icon: Network },
  { href: "/projects", label: "项目", icon: Star },
  { href: "/about", label: "关于", icon: UserRound },
  { href: "/share", label: "分享", icon: Globe },
];

export default function Nav() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={reduceMotion ? false : { y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={SPRING_SOFT}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-5"
    >
      <nav
        aria-label="主导航"
        className="liquid-glass flex items-center gap-1 p-1.5 sm:gap-2 sm:px-2"
      >
        {items.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(`${item.href}/`)) ||
            (item.href === "/blog" && pathname === "/article");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="liquid-glass-option gap-2 px-3 text-sm font-medium sm:px-4"
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive ? <GlassLens layoutId="site-nav-lens" /> : null}
              <Icon aria-hidden="true" className="relative z-10 h-4 w-4" />
              <span className="relative z-10 hidden md:inline">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </motion.header>
  );
}
