import React from 'react';
import { Store } from 'lucide-react-native';
import * as LucideIcons from 'lucide-react-native';

/**
 * Dynamic Icon Component - Renders Lucide icons dynamically by name
 * @param {string} name - Icon name from Lucide (e.g., "Utensils", "Shirt", "lucide:Laptop")
 * @param {string} color - Icon color (default: "#000")
 * @param {number} size - Icon size (default: 24)
 */
const DynamicIcon = ({ name, color = '#000', size = 24 }) => {
  // Clean icon name - remove "lucide:" prefix if present
  let iconName = name;
  if (typeof name === 'string') {
    iconName = name.replace('lucide:', '').trim();
  }

  // Get the Icon component from the namespace
  const IconComponent = LucideIcons[iconName];

  // If icon not found, use Store as fallback
  if (!IconComponent) {
    console.warn(`[DynamicIcon] Icon "${iconName}" not found. Using Store as fallback.`);
    return <Store color={color} size={size} />;
  }

  // Render using JSX with the dynamic component
  return <IconComponent color={color} size={size} />;
};

export default DynamicIcon;

