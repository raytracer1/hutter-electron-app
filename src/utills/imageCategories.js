export const IMAGE_CATEGORIES = [
  { value: 'logo', label: 'Logo', color: 'blue' },
  { value: 'sponsor', label: 'Sponsor', color: 'green' },
  { value: 'graphic', label: 'Graphic', color: 'purple' },
  { value: 'league', label: 'League', color: 'orange' },
  { value: 'size-label', label: 'Size Label', color: 'red' },
  { value: 'number', label: 'Number', color: 'indigo' },
  { value: 'name', label: 'Name', color: 'pink' },
  { value: 'country-flag', label: 'Country Flag', color: 'yellow' },
  { value: 'other', label: 'Other', color: 'gray' },
];

export const getCategoryLabel = (value) => {
  const category = IMAGE_CATEGORIES.find(cat => cat.value === value);
  return category ? category.label : value;
};

export const getCategoryColor = (value) => {
  const category = IMAGE_CATEGORIES.find(cat => cat.value === value);
  return category ? category.color : 'gray';
};

export const getCategoryBadgeColor = (value) => {
  const color = getCategoryColor(value);
  const colorMap = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    purple: 'bg-purple-600',
    orange: 'bg-orange-600',
    red: 'bg-red-600',
    indigo: 'bg-indigo-600',
    pink: 'bg-pink-600',
    yellow: 'bg-yellow-600',
    gray: 'bg-gray-600',
  };
  return colorMap[color] || 'bg-gray-600';
}; 