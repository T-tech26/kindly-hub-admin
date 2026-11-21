import { parseISO, isSameMonth, subMonths, differenceInHours, formatDistanceToNowStrict, format } from "date-fns";


export const addNewsFeatureImage = (
    documents: NewsReleaseType[],
    images: FileType[]
) => {
    return documents.map(news => {
        const newsImage = images.find(file => file.name === news.image);

        const imageUrl = newsImage 
            ? `${process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_URL}/storage/buckets/${newsImage.bucketId}/files/${newsImage.$id}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID}&mode=admin`
            : news.image;

        return {
            ...news,
            image: imageUrl,
            fileId: newsImage?.$id
        }
    });
}


export const formatAmount = (amount: string) => {
  if (!amount || isNaN(Number(amount))) return '0.00';

  const num = parseFloat(amount);

  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
  } else if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  } else if (num >= 100_000) {
    return (num / 1_000).toFixed(0) + 'K';
  } else {
    // Format numbers like 9,450.75
    return num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
};


export const calculateGrowth = (
    successStories: SuccessStoryType[] | NewsReleaseType[]
) => {
  const now = new Date();
  const lastMonth = subMonths(now, 1);

  const currentMonthCount = successStories.filter(story =>
    isSameMonth(parseISO(story.$createdAt), now)
  ).length;

  const previousMonthCount = successStories.filter(story =>
    isSameMonth(parseISO(story.$createdAt), lastMonth)
  ).length;

  const growth = previousMonthCount === 0
    ? 100
    : ((currentMonthCount - previousMonthCount) / previousMonthCount) * 100;

  return Math.round(growth);
};


export const getSmartDateDisplay = (dateString: string) => {
  const date = parseISO(dateString);
  const now = new Date();

  const hoursDiff = differenceInHours(now, date);

  if (hoursDiff < 24) {
    // Show "2 hours ago", "5 hours ago"
    return formatDistanceToNowStrict(date, { addSuffix: true });
  } else if (hoursDiff < 72) {
    // Show "2 days ago"
    return formatDistanceToNowStrict(date, { addSuffix: true });
  } else {
    // If it's older than 3 days, show only the date
    return format(date, 'yyyy-MM-dd');
  }
};

// /* eslint-disable @typescript-eslint/no-explicit-any */
export const parseStringify = (value: any) => JSON.parse(JSON.stringify(value));
// /* eslint-enable @typescript-eslint/no-explicit-any */