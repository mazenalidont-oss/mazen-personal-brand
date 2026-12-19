import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <main id="main-content" className="state-page">
      <div className="state-content">
        <h1>هذه الصفحة غير موجودة.</h1>
        <p>قد يكون الرابط غير صحيح أو الصفحة غير متاحة.</p>
        <Link to="/" className="state-button">
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main id="main-content" className="state-page">
      <div className="state-content">
        <h1>تعذّر تحميل الصفحة.</h1>
        <p>يمكنك المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.</p>
        <div className="state-actions">
          <button
            type="button"
            className="state-button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            المحاولة مرة أخرى
          </button>
          <Link to="/" className="state-link">
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "google-site-verification", content: "9ihfUDr_PL-kcKgofiCXjUfAAy_whQ-CDfBm00-Rh4U" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "مازن القدومي" },
      {
        name: "description",
        content: "رحلة مازن القدومي في صناعة المحتوى وريادة الأعمال والذكاء الاصطناعي.",
      },
      { name: "author", content: "مازن القدومي" },
      { name: "application-name", content: "مازن القدومي" },
      { property: "og:site_name", content: "مازن القدومي" },
      { property: "og:title", content: "مازن القدومي" },
      {
        property: "og:description",
        content: "رحلة مازن القدومي في صناعة المحتوى وريادة الأعمال والذكاء الاصطناعي.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_AR" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/favicon.png", sizes: "192x192" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          الانتقال إلى المحتوى
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
