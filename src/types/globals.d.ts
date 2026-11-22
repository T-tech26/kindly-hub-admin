type SuccessStoryResponse = {
    status: 'success';
    data: SuccessStoryType;
} | {
    status: 'error';
    error: string;
} | {
    status: 'info';
    message: string;
}

type ResponseStatus = {
    status: 'error';
    error: string;
} | {
    status: 'success';
    message: string;
}

type SuccessStoryType = {
    name: string;
    description: string;
    testimonial: string;
    $id: string;
    $permissions: string[];
    $createdAt: string;
    $updatedAt: string;
    $sequence: string;
    $databaseId: string;
    $tableId: string;
}

type NewsReleaseType = {
    title: string;
    summary: string;
    content: string;
    image: string;
    imageId: string;
    date: string;
    $id: string;
    $permissions: string[];
    $createdAt: string;
    $updatedAt: string;
    $sequence: string;
    $databaseId: string;
    $tableId: string;
}

type CombinedContentItem = (NewsReleaseType & { type: 'news' }) | (SuccessStoryType & { type: 'success' });