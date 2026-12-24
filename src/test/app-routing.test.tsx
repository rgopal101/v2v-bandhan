import { createRoutesFromElements, matchRoutes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "@/App";
import { isValidElement } from "react";
import { adminPages } from "@/lib/admin-pages";

const routes = createRoutesFromElements(App().props.children);

describe("App routing", () => {
  it.each([
    ["/", "/"], ["/search", "/search"], ["/contact", "/contact"],
    ["/compare", "/compare"], ["/favorites", "/favorites"],
    ["/membership", "/membership"], ["/membership/Gold", "/membership/:name"],
    ["/profiles/1", "/profiles/:id"], ["/success-stories", "/success-stories"],
    ["/myprofile", "/myprofile"], ["/login", "/login"],
    ["/about-us", "/:slug"], ["/faq-page", "/:slug"],
    ["/privacy-policy", "/:slug"], ["/terms-condition", "/:slug"],
    ["/admin/login", "/admin/login"], ["/admin/profiles", "profiles"],
    ["/admin/memberships", "memberships"], ["/admin/stories", "stories"],
    ["/admin/inquiries", "inquiries"], ["/admin/data", "data"],
  ])("resolves %s to its uploaded page", (path, expected) => {
    expect(matchRoutes(routes, path)?.at(-1)?.route.path).toBe(expected);
  });

  it.each([["/browse", "/search"], ["/terms", "/terms-condition"], ["/privacy", "/privacy-policy"]])(
    "redirects the legacy URL %s to %s", (path, target) => {
      const route = matchRoutes(routes, path)?.at(-1)?.route;
      const element = route?.element;
      expect(isValidElement<{ to: string }>(element) ? element.props.to : undefined).toBe(target);
    },
  );

  it("resolves the admin landing page to the dashboard", () => {
    expect(matchRoutes(routes, "/admin")?.at(-1)?.route.index).toBe(true);
  });

  it("resolves every exact database menu link to its dedicated page route", () => {
    for (const page of adminPages) {
      const expected = page.path.slice("/admin/".length).split("?")[0];
      expect(matchRoutes(routes, page.path)?.at(-1)?.route.path).toBe(expected);
    }
  });

  it("registers compatibility redirects for every old PHP URL", () => {
    for (const page of adminPages) {
      const path = page.path.split("?")[0] + ".php";
      const element = matchRoutes(routes, path)?.at(-1)?.route.element;
      expect(isValidElement<{ destination: string }>(element) ? element.props.destination : undefined).toBe(page.path);
    }
  });

  it("redirects every previous friendly module URL to the database-named page", () => {
    for (const page of adminPages) {
      const route = matchRoutes(routes, page.legacyPath)?.at(-1)?.route;
      const element = route?.element;
      expect(isValidElement<{ to: string }>(element) ? element.props.to : undefined).toBe(page.path);
    }
  });
});
