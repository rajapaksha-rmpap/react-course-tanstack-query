/**
 * ============================ Optimistic Updating with Tanstack Query ===========================
 * -> use `onMutate` property to update the cached data of previous related queries, so that the UI
 *    is updated with the new data immediately. Make sure to cancel any ongoing queries with the
 *    same queryKey.
 * -> use `onError` property to rollback to the previous queried data in case the mutation request
 *    fails. In order to obtain the previous event data, get the quried data using `queryClient.getQueryData`
 *    method before overwriting them with the form data, return it from the `onMutate` function,
 *    and accept it as `context` in the `onError` function.
 * -> use `onSettled` property to invalidate any related queries that may get affected by the event
 *    update, so those queries get refetched, thus guaranteeing the displayed data is indeed in sync
 *    with the backend.
 */

import { useNavigate, useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";

import Modal from "../UI/Modal.jsx";
import EventForm from "./EventForm.jsx";
import LoadingIndicator from "../UI/LoadingIndicator.jsx";

import queryClient, { getEventDetails, updateEvent } from "../../util/http.js";
import ErrorBlock from "../UI/ErrorBlock.jsx";

export default function EditEvent() {
  const navigate = useNavigate();
  const { id: eventId } = useParams();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["event", { eventId }],
    queryFn: (meta) => getEventDetails(meta, eventId),
  });

  const { mutate } = useMutation({
    mutationFn: updateEvent,
    // step 1 - update the cached data for the newly edited event to update the UI
    onMutate: async (data) => {
      // `data` is the same as the data object passed into the mutate function as input argument

      // cancel any ongoing query for the same query key that may fetch old data
      await queryClient.cancelQueries(["event", { eventId }]);

      // get a copy of the existing event data
      const prevEventData = queryClient.getQueryData(["event", { eventId }]);
      // overwrite the cached event data with the edited data obtained from the form
      queryClient.setQueryData(["event", { eventId }], data.eventData);

      // any data returned by the `onMutate` function will be available as `context` in `onError` function
      return { prevEventData };
    },
    // step 2 - handle errors
    onError: (error, data, context) => {
      // rollback to the previous event data
      queryClient.setQueryData(["event", { eventId }], context.prevEventData);
    },
    // step 3 - assure sync with the backend
    onSettled: () => {
      queryClient.invalidateQueries(["event", { eventId }]); // only this event
      queryClient.invalidateQueries({
        // all events and search events
        queryKey: ["events"],
        refetchType: "none",
      });
    },
  });

  function handleSubmit(formData) {
    mutate({ eventId, eventData: formData });
    navigate("../"); // move to the event details page
  }

  function handleClose() {
    navigate("../");
  }

  let content = <></>;
  if (isError) {
    content = (
      <>
        <ErrorBlock
          title="Loading event details failed"
          message={
            error.info?.message ||
            "Something went wrong. Pleaser try again later."
          }
        />
        <div className="form-actions">
          <button onClick={() => navigate("../")} className="button">
            Okay
          </button>
        </div>
      </>
    );
  }
  if (data) {
    content = (
      <>
        <EventForm inputData={data} onSubmit={handleSubmit}>
          <Link to="../" className="button-text">
            Cancel
          </Link>
          <button type="submit" className="button">
            Update
          </button>
        </EventForm>
      </>
    );
  }
  if (isPending) {
    content = (
      <div className="center">
        <LoadingIndicator />
      </div>
    );
  }

  return <Modal onClose={handleClose}>{content}</Modal>;
}
