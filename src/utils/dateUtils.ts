export const formatEgyptDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    timeZone: 'Africa/Cairo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

export const formatEgyptTime = (dateString: string): string => {
  return new Date(dateString).toLocaleTimeString('en-US', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

export const formatEgyptDateTime = (dateString: string): string => {
  const date = formatEgyptDate(dateString);
  const time = formatEgyptTime(dateString);
  return `${date} ${time}`;
};
