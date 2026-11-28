import { getRequestConfig } from 'next-intl/server';
import common from '../messages/uk/common.json';
export default getRequestConfig(async () => ({
  locale: 'uk',
  messages: { common },
}));
