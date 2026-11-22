'use server'

import { ID, Query } from "node-appwrite";
import { createAdminClient, createSessionClient } from "./appwrite/config"
import { FormData } from "@/components/StorieForm";
import { ContentFormData } from "@/components/ContentForm";
import { cookies } from "next/headers";
import { parseStringify } from "./utils";
import { requireAdmin } from "./auth";


export const createSuccessStory = async (data: FormData): Promise<SuccessStoryResponse> => {
    try {
        await requireAdmin();
        
        const { tableDB } = await createAdminClient();

        const createdDocument = await tableDB.createRow({
            databaseId: process.env.APPWRITE_DATABASE_ID!,
            tableId: process.env.APPWRITE_SUCCESS_STORY_COLLECTION_ID!,
            rowId: ID.unique(),
            data
        });

        if(!createdDocument) {
            return {
                status: 'error',
                error: "Failed to upload success story"
            }
        }

        return {
            status: 'info',
            message: 'Success story uploaded successfully'
        };
    } catch (error) {
        console.error("Error creating success story:", error);
        return {
            status: 'error',
            error: "An unexpected error occurred while uploading the success story"
        }
    }
}


export const getAllSuccessStories = async (): Promise<SuccessStoryType[]> => {
    try {
        await requireAdmin();

        const { tableDB } = await createAdminClient();
        
        const successStories = await tableDB.listRows({
            databaseId: process.env.APPWRITE_DATABASE_ID!,
            tableId: process.env.APPWRITE_SUCCESS_STORY_COLLECTION_ID!,
            queries: [Query.orderDesc('$createdAt')]
        }); 

        return parseStringify(successStories.rows);
    } catch (error) {
        console.error('Error fetching success stories:', error);
        return [];
    }
}


export const createNewRelease = async (data: ContentFormData): Promise<ResponseStatus> => {
    try {
        await requireAdmin();

        const { tableDB, storage } = await createAdminClient();

        const { image, ...rest } = data;  
        
        const createImage = await storage.createFile({
            bucketId: process.env.APPWRITE_IMAGE_BUCKET_ID!,
            fileId: ID.unique(),
            file: image
        });

        if(!createImage) {
            return {
                status: 'error',
                error: 'Failed uploading image'
            }
        }

        const imageId = createImage.$id;

        const createDocument = await tableDB.createRow({
            databaseId: process.env.APPWRITE_DATABASE_ID!,
            tableId: process.env.APPWRITE_NEWS_COLLECTION_ID!,
            rowId: ID.unique(),
            data: {
                ...rest,
                imageId: imageId
            }
        })

        if(!createDocument) {
            return {
                status: 'error',
                error: 'Failed uploading news release'
            }
        }

        return {
            status: 'success',
            message: 'News release uploaded successfully'
        }
    } catch (error) {
        console.error('Error creating new release content:', error);
        return {
            status: 'error',
            error: 'An unexpected error occurred while uploading news release'
        }
    }
}


export const getAllNesRelease = async (): Promise<NewsReleaseType[]> => {
    try {
        await requireAdmin();
        
        const { tableDB } = await createAdminClient();

        const news = await tableDB.listRows({
            databaseId: process.env.APPWRITE_DATABASE_ID!,
            tableId: process.env.APPWRITE_NEWS_COLLECTION_ID!,
            queries: [Query.orderDesc('$createdAt')]
        });

        const newsFeed = news.rows.map(news => ({
            ...news,
            image: `${process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_URL}/storage/buckets/${process.env.NEXT_PUBLIC_APPWRITE_IMAGE_BUCKET_ID}/files/${news.imageId}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID}&environment=&impersonateuserid=&mode=admin`
        }))

        return parseStringify(newsFeed);

    } catch (error) {
        console.error('Error fetching all news releases:', error);
        return [];
    }
}


export const signin = async (email: string, password: string): Promise<ResponseStatus> => {
    try {
        const { account, users } = await createAdminClient();
        
        const session = await account.createEmailPasswordSession({ email, password });

        const user = await users.get({ userId: session.userId });

        if(!user || !user.labels.includes('admin')) {
            return { status: 'error', error: 'Email or password incorrect.' };
        }

        (await cookies()).set("appwrite-session", session.secret, {
            path: "/",
            httpOnly: true,
            sameSite: "strict",
            secure: true,
        });

        return {
            status: 'success',
            message: 'Login successfull.'
        }
    } catch (error: unknown) {
       console.error('Error signing in', error);

       
       if (typeof error === 'object' && error !== null && 'type' in error && error.type === 'user_invalid_credentials') {
            return {
               status: 'error',
               error: 'Email or password incorrect.' 
            }
       }

       return {
            status: 'error',
            error: 'An unexpected error occured while trying to log in.' 
        }
    }
};


export const getLoggedInUser = async () => {
    try {
        const { account } = await createSessionClient();
        await account.get();

    } catch (error) {
        console.error("Error getting logged in user", error);

        (await cookies()).delete('appwrite-session');
    }
};


export const logOut = async () => {
    try {
        const { account } = await createSessionClient();
        
        (await cookies()).delete('appwrite-session');

        await account.deleteSession({ sessionId: 'current' });

        return 'success';
        
    } catch (error) {
        console.error("Error logging out user", error);

        return 'error'
    }
};