import api from "@/api/api";
import EditEventPage, { ParamsProps } from "./index";
import axios from "axios"



// Required for static export with dynamic routes
export async function generateStaticParams(): Promise<ParamsProps[]> {
  try {
    const {data} = await axios.get('http://localhost:8080/events');
    return data.map((event: { id: string }) => ({
        id: event.id,
      }));
  } catch (error) {
    // Fallback to empty array if API call fails during build
    console.error('Error fetching events for generateStaticParams:', error);
    // Return an prepopulated list of ids:
    return [{ id: 'b068f0b9-5461-48b4-ba16-48e4e0ba9f35' }, { id: '77700dcf-4e41-4733-b7b2-df6da4d2a664' }, { id: '081da7b2-dcad-49a5-85ae-554704b27c71' }];
  }
}

export default async function Page({ params }: { params: Promise<ParamsProps> }) {
    const { id } = await params;
  return <EditEventPage id={id} />;
}