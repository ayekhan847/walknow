
import { Card, Button } from 'react-bootstrap';

function LocationMap() {

  return (
    <Card className="map-card mt-4">
      <Card.Body>
        <h4>Explore nearby walking areas</h4>
        <p>Find places to walk around Redmond, WA.</p>

        <iframe
        title="Map of Redmond"
        src="https://www.openstreetmap.org/export/embed.html?bbox=-122.16%2C47.64%2C-122.08%2C47.71&layer=mapnik"
        style={{
            display: 'block',
            width: '100%',
            height: '300px',
            border: 'none'
        }}
        />

        <Button
          as="a"
          href="https://www.google.com/maps/search/parks+near+Redmond+WA"
          target="_blank"
          rel="noopener noreferrer"
          variant="outline-success"
          className="mt-3"
        >
          Find nearby parks
        </Button>

      </Card.Body>
    </Card>
  );
}

export default LocationMap;
