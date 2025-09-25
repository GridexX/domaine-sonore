import api from "@/api/api";
import EventDetailsPage from ".";

// Required for static export with dynamic routes
export async function generateStaticParams() {
  try {
    const response = await api.get('/events');
    return response.data.map((event: { id: string }) => ({
      id: event.id,
    }));
  } catch (error) {
    // Fallback to empty array if API call fails during build
    console.error('Error fetching events for generateStaticParams:', error);
    return [];
  }
}


export default function EventPage({ params }: { params: { id: string } }) {
  const { id } = params;
  return <EventDetailsPage id={id} />;
}