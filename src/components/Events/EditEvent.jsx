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

/**
 * ============================ Using Tanstack Query with React Router ============================
 * -> define a `loader` function with `queryClient.fetchQuery()` method with the same query
 *    configuration object. Therefore, the event data will get automatically loaded first, and then
 *    the event edit modal will be rendered.
 * -> keep the `useQuery()` call inside the `EditEvent` component because it adds the functionality
 *    of automatically loading data when the browser tab switches.
 * -> for `action`, no need to perform a mutation request using Tanstack Query; directly call the
 *    `updateEvent` function.
 * -> invalidate all the relevant queries to automatically fetch the updated data from the backend
 */

import {
  useParams,
  useNavigate,
  useNavigation,
  useSubmit,
  Link,
  redirect,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
// import { useMutation } from "@tanstack/react-query";

import Modal from "../UI/Modal.jsx";
import EventForm from "./EventForm.jsx";
import LoadingIndicator from "../UI/LoadingIndicator.jsx";

import queryClient, { getEventDetails, updateEvent } from "../../util/http.js";
import ErrorBlock from "../UI/ErrorBlock.jsx";

export function loader({ params }) {
  // programmaticaly query the data; the same query config object
  return queryClient.fetchQuery({
    queryKey: ["event", { eventId: params.id }],
    qureyFn: ({ signal, queryKey }) =>
      getEventDetails({ signal, ...queryKey[1] }),
  });
}

export async function action({ request, params }) {
  console.log("EditEvent - action - I'm here");
  const formData = await request.formData();
  const newEventData = Object.fromEntries(formData);

  await updateEvent({ eventId: params.id, eventData: newEventData }); // error?
  // invalidate queries
  await queryClient.invalidateQueries(["event", { eventId: params.id }]);
  await queryClient.invalidateQueries({
    queryKey: ["events"],
    // refetchType: "none",
  });

  // navigate to event details page
  return redirect("../");
}

export default function EditEvent() {
  const { id: eventId } = useParams();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const submit = useSubmit();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["event", { eventId }],
    queryFn: ({ signal }) => getEventDetails({ signal, eventId }),
    staleTime: 10 * 1000, // 10 seconds
  });

  // const { mutate } = useMutation({
  //   mutationFn: updateEvent,
  //   // step 1 - update the cached data for the newly edited event to update the UI
  //   onMutate: async (data) => {
  //     // `data` is the same as the data object passed into the mutate function as input argument

  //     // cancel any ongoing query for the same query key that may fetch old data
  //     await queryClient.cancelQueries(["event", { eventId }]);

  //     // get a copy of the existing event data
  //     const prevEventData = queryClient.getQueryData(["event", { eventId }]);
  //     // overwrite the cached event data with the edited data obtained from the form
  //     queryClient.setQueryData(["event", { eventId }], data.eventData);

  //     // any data returned by the `onMutate` function will be available as `context` in `onError` function
  //     return { prevEventData };
  //   },
  //   // step 2 - handle errors
  //   onError: (error, data, context) => {
  //     // rollback to the previous event data
  //     queryClient.setQueryData(["event", { eventId }], context.prevEventData);
  //   },
  //   // step 3 - assure sync with the backend
  //   onSettled: () => {
  //     queryClient.invalidateQueries(["event", { eventId }]); // only this event
  //     queryClient.invalidateQueries({
  //       // all events and search events
  //       queryKey: ["events"],
  //       refetchType: "none",
  //     });
  //   },
  // });

  function handleSubmit(formData) {
    // // with useMutation
    // mutate({ eventId, eventData: formData });
    // navigate("../"); // move to the event details page

    // with React Router
    submit(formData, { method: "PUT" }); // method is not used but essential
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
          {navigation.state !== "submitting" && (
            <>
              <Link to="../" className="button-text">
                Cancel
              </Link>
              <button type="submit" className="button">
                Update
              </button>
            </>
          )}
          {navigation.state === "submitting" && (
            <button disabled className="button">
              Updating
            </button>
          )}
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
