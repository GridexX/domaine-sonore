import api from "@/api/api";
import EventDetailsPage from ".";
import { ParamsProps } from "@/app/admin/edit-event/[id]";
import axios from "axios";
import { Suspense } from "react";

// Required for static export with dynamic routes
export async function generateStaticParams(): Promise<ParamsProps[]> {
  try {
    const response = await api.get('/events');
    // const res = await axios.get('/api/address');
    return response.data.map((event: { id: string }) => ({
      id: event.id,
    }));
  } catch (error) {
    // Fallback to empty array if API call fails during build
    console.error('Error fetching events for generateStaticParams:', error);
    return [];
  }
}


export default async function EventPage({ params }: { params: Promise<ParamsProps> }) {
  const { id } = await params;
  return (
  <Suspense fallback={<div>Loading...</div>}>
    <EventDetailsPage id={id} />
  </Suspense>
);
}