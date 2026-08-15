import React from "react";
import { useTranslation } from "react-i18next";
import Icon from "../AppIcon/AppIcon";
import "./CategorySelector.css";

const DEFAULT_CATEGORIES = [
  { id: "1", key: "graffiti", icon: "Paintbrush", colorClass: "color-red" },
  { id: "2", key: "trash", icon: "Trash2", colorClass: "color-orange" },
  { id: "3", key: "infrastructure", icon: "Construction", colorClass: "color-yellow" },
  { id: "4", key: "street_lighting", icon: "Lightbulb", colorClass: "color-blue" },
  { id: "5", key: "vegetation", icon: "TreePine", colorClass: "color-green" },
  { id: "6", key: "traffic", icon: "Car", colorClass: "color-purple" },
  { id: "7", key: "public_safety", icon: "Shield", colorClass: "color-red" },
  { id: "8", key: "noise", icon: "Volume2", colorClass: "color-indigo" },
  { id: "9", key: "water", icon: "Droplet", colorClass: "color-cyan" },
  { id: "10", key: "other", icon: "MoreHorizontal", colorClass: "color-gray" },
];

const COLOR_CLASSES = ["color-red", "color-orange", "color-yellow", "color-blue", "color-green", "color-purple", "color-indigo", "color-cyan", "color-gray"];

const CategorySelector = ({ selectedCategory, onCategorySelect, error, categories: categoriesProp }) => {
  const { t } = useTranslation();

  // Real backend departments arrive pre-resolved (name/description as plain
  // strings); the built-in fallback list is translated via i18n keys instead.
  const categories = categoriesProp && categoriesProp.length > 0
    ? categoriesProp.map((c, i) => ({
        id: String(c.id ?? c.departmentId ?? c.department_id),
        name: c.name,
        description: c.description || "",
        icon: c.icon || "MoreHorizontal",
        colorClass: c.colorClass || COLOR_CLASSES[i % COLOR_CLASSES.length],
      }))
    : DEFAULT_CATEGORIES.map((c) => ({
        id: c.id,
        name: t(`categories.${c.key}.name`),
        description: t(`categories.${c.key}.description`),
        icon: c.icon,
        colorClass: c.colorClass,
      }));

  return (
  <div>
    <div className="category-selector-grid">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => onCategorySelect(category.id)}
          className={`category-selector-card ${
            selectedCategory === category.id ? "selected" : ""
          }`}
        >
          <div className="category-selector-card-inner">
            <div
              className={`category-selector-icon-wrap ${
                selectedCategory === category.id
                  ? ""
                  : category.colorClass
              }`}
            >
              <Icon name={category.icon} size={20} />
            </div>

            <div className="category-selector-content">
              <h3 className="category-selector-title">
                {category.name}
              </h3>
              {category.description && (
                <p className="category-selector-desc">
                  {category.description}
                </p>
              )}
            </div>

            {selectedCategory === category.id && (
              <div className="category-selector-check">
                <Icon name="CheckCircle" size={20} />
              </div>
            )}
          </div>
        </button>
      ))}
    </div>

    {error && (
      <p className="category-selector-error">
        <Icon name="AlertCircle" size={16} />
        {error}
      </p>
    )}

    {selectedCategory && (
      <div className="category-selector-summary">
        <Icon name="CheckCircle" size={20} />
        <span>
          {t("complaint.category_selected")}{" "}
          {categories.find((c) => c.id === selectedCategory)?.name}
        </span>
      </div>
    )}
  </div>
);
};

export default CategorySelector;
