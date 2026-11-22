import 'server-only'
import { createSessionClient } from './appwrite/config'

export const requireAdmin = async () => {
    const { account } = await createSessionClient();

    const user = await account.get();

    if(!user.labels.includes('admin')) {
        throw new Error('Unauthorized');
    }

    return user;
}