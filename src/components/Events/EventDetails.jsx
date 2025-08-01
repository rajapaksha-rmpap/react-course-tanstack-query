import { useState } from "react";
import {
  useParams,
  useNavigate,
  useNavigation,
  Link,
  Outlet,
} from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";

import Header from "../Header.jsx";
import Modal from "../UI/Modal.jsx";
import ErrorBlock from "../UI/ErrorBlock.jsx";

import queryClient, {
  BASE_URL,
  getEventDetails,
  deleteEvent,
} from "../../util/http.js";
import LoadingIndicator from "../UI/LoadingIndicator.jsx";

export default function EventDetails() {
  console.log("EventDetails - rendering...");

  const [isDeleting, setIsDeleting] = useState(false);

  const { id: eventId } = useParams();
  const navigate = useNavigate();
  const navigation = useNavigation();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["event", { eventId }],
    queryFn: ({ signal }) => getEventDetails({ signal, eventId }),
  });

  const {
    mutate,
    isPending: isDeletionPending,
    isError: isDeletionError,
    error: deletionError,
  } = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      // invalidate the queried data for '/events' page and refetch the data
      queryClient.invalidateQueries({
        queryKey: ["events"],
        refetchType: "none", // disable automatic refetching
        // exact: true, // match query key exactly
      });
      // navigate back to "/events" page
      navigate("/events");
    },
  });

  function handleStartDelete() {
    setIsDeleting(true);
  }

  function handleStopDelete() {
    setIsDeleting(false);
  }

  function handleDelete() {
    mutate(eventId);
  }

  return (
    <>
      {isDeleting && (
        <Modal onClose={handleStopDelete}>
          <>
            {isDeletionError && (
              <ErrorBlock
                title="Item deletion failed"
                message={
                  deletionError.info?.message ||
                  "Something went wrong. Please try again later."
                }
              />
            )}
            <h2>Confirm Deletion</h2>
            <p>
              Are you sure you want to delete this item? This action cannot be
              undone.
            </p>
            <div className="form-actions">
              {!isDeletionPending && (
                <button onClick={handleStopDelete} className="button-text">
                  Cancel
                </button>
              )}
              <button
                onClick={handleDelete}
                disabled={isDeletionPending}
                className="button"
              >
                {isDeletionPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </>
        </Modal>
      )}
      <Outlet />
      <Header>
        <Link to="/events" className="nav-item">
          View all Events
        </Link>
      </Header>
      {isError && (
        <ErrorBlock
          title="Loading event details failed"
          message={
            error.info?.message ||
            "Something went wrong. Please try again later."
          }
        />
      )}
      {isPending && (
        <div className="center">
          <LoadingIndicator />
        </div>
      )}
      {data && (
        <article id="event-details">
          <header>
            <h1>{data.title}</h1>
            {navigation.state !== "loading" && (
              <nav>
                <button onClick={handleStartDelete}>Delete</button>
                <Link to="edit">Edit</Link>
              </nav>
            )}
            {navigation.state === "loading" && <p>loading...</p>}
          </header>
          <div id="event-details-content">
            <img src={BASE_URL + "/" + data.image} alt={data.title} />
            <div id="event-details-info">
              <div>
                <p id="event-details-location">{data.location}</p>
                <time dateTime={`Todo-DateT$Todo-Time`}>
                  {data.date} @ {data.time}
                </time>
              </div>
              <p id="event-details-description">{data.description}</p>
            </div>
          </div>
        </article>
      )}
    </>
  );
}
