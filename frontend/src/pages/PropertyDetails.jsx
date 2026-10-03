import { Link, useParams } from "react-router-dom";

const PropertyDetails = () => {
  const { id } = useParams();

  return (
    <div>
      <Link to="/properties">← Back to Properties</Link>

      <h1>Property Details</h1>

      <p>Property ID: {id}</p>
    </div>
  );
};

export default PropertyDetails;