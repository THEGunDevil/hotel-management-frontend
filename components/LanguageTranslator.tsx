"use client";

import { useEffect } from "react";
import { useLang } from "@/lib/i18n";
import { translateBangla } from "@/lib/translate";

const textOriginals = new WeakMap<Text, string>();

function translateTextValue(value: string, lang: "en" | "bn") {
  return lang === "bn" ? translateBangla(value) : value;
}

function translateTextNode(node: Text, lang: "en" | "bn") {
  const parent = node.parentElement;
  if (!parent) return;
  const tag = parent.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return;
  if (!node.nodeValue || !node.nodeValue.trim()) return;

  if (lang === "en") {
    const original = textOriginals.get(node);
    if (original != null && node.nodeValue !== original) {
      node.nodeValue = original;
    }
    return;
  }

  const current = node.nodeValue;
  const stored = textOriginals.get(node);

  // Detect a React-driven update: the current value is neither the stored
  // English source nor its Bangla translation.
  let original = stored;
  if (stored != null) {
    const translated = translateTextValue(stored, "bn");
    if (current !== stored && current !== translated) {
      original = current;
      textOriginals.set(node, current);
    }
  } else {
    original = current;
    textOriginals.set(node, current);
  }

  const result = translateTextValue(original!, "bn");
  if (result !== node.nodeValue) {
    node.nodeValue = result;
  }
}

function translateAttributes(el: Element, lang: "en" | "bn") {
  const tag = el.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return;
  for (const attr of ["placeholder", "title", "aria-label", "alt"]) {
    const current = el.getAttribute(attr);
    if (current === null) continue;
    const dataAttr = `data-i18n-${attr}`;
    if (lang === "en") {
      const original = el.getAttribute(dataAttr);
      if (original !== null) {
        el.setAttribute(attr, original);
        el.removeAttribute(dataAttr);
      }
      continue;
    }
    const stored = el.getAttribute(dataAttr);
    let original = stored ?? current;
    if (stored !== null) {
      const translated = translateTextValue(stored, "bn");
      if (current !== stored && current !== translated) {
        original = current;
        el.setAttribute(dataAttr, current);
      }
    } else {
      el.setAttribute(dataAttr, current);
      original = current;
    }
    const translated = translateTextValue(original, "bn");
    if (translated !== current) {
      el.setAttribute(attr, translated);
    }
  }
}

function translateSubtree(root: Node, lang: "en" | "bn") {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) {
    return;
  }
  const element = root as Element;
  if (element.tagName && (element.tagName === "SCRIPT" || element.tagName === "STYLE")) {
    return;
  }
  translateAttributes(element, lang);
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    translateTextNode(node as Text, lang);
  }
  // Translate attributes of descendants.
  if (element.querySelectorAll) {
    element.querySelectorAll("*").forEach((el) => translateAttributes(el, lang));
  }
}

export function LanguageTranslator() {
  const { lang } = useLang();

  useEffect(() => {
    if (typeof document === "undefined") return;

    const runAll = () => {
      translateSubtree(document.body, lang);
    };

    runAll();

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData" && mutation.target.nodeType === Node.TEXT_NODE) {
          translateTextNode(mutation.target as Text, lang);
        } else if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            translateSubtree(node, lang);
          });
        } else if (mutation.type === "attributes" && mutation.target.nodeType === Node.ELEMENT_NODE) {
          translateAttributes(mutation.target as Element, lang);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      characterDataOldValue: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label", "alt"],
    });

    return () => observer.disconnect();
  }, [lang]);

  return null;
}
