/**
 * Converts a Lucide icon definition into a generic Element (SVG)
 * @param iconNode The icon definition from Lucide (e.g. imports from 'lucide/...')
 * @param className Optional class names to apply to the SVG element.
 * @returns An SVG Element.
 */
export const renderIcon = (iconNode: any, className: string = ''): Element => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  const defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  };

  // Apply default attributes
  Object.entries(defaultAttributes).forEach(([key, value]) => {
    svg.setAttribute(key, value);
  });

  // Apply custom class
  if (className) {
    // Check if class already exists in attributes? 
    // Usually we just setAttribute('class', ...) for simple cases
    // But if we want to merge, we could. For now, simple set.
    const currentClass = svg.getAttribute('class') || '';
    svg.setAttribute('class', (currentClass + ' ' + className).trim());
  }

  // Helper to create child elements recursively
  const createChild = ([tag, attrs, children]: any) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);

    Object.entries(attrs || {}).forEach(([key, value]) => {
      element.setAttribute(key, String(value));
    });

    if (children && children.length > 0) {
      children.forEach((child: any) => {
        element.appendChild(createChild(child));
      });
    }

    return element;
  };

  // Check if iconNode is valid array
  if (Array.isArray(iconNode)) {
    iconNode.forEach((child) => {
      svg.appendChild(createChild(child));
    });
  }

  return svg;
};
