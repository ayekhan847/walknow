
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
function NavigationBar({ user, handleLogout }) {
  return (
    <Navbar className="navigation" expand="sm">
      <Container>
        <Navbar.Brand as={Link} to="/">
          WalkNow
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-nav" />

        <Navbar.Collapse id="main-nav">
          <Nav className="ms-auto">
            <Nav.Link as={Link} to="/">
              Home
            </Nav.Link>

            <Nav.Link as={Link} to="/preferences">
              Preferences
            </Nav.Link>

            <Nav.Link as={Link} to="/account">
              {user ? 'Account' : 'Log in'}
            </Nav.Link>

            {user && (
              <Button
                variant="outline-success"
                onClick={handleLogout}
              >
                Log out
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
