import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

function HeaderNavigation(){
    return (
        <>   
        <Navbar className="header-navigation" bg="primary" data-bs-theme="dark">
        <Container>
          <Navbar.Brand href="/">Shore360 Agency</Navbar.Brand>
          <Nav className="me-auto">
            <Nav.Link href="/">Home</Nav.Link>
            <Nav.Link href="/client">Client</Nav.Link>
            <Nav.Link href="/staff">Staff</Nav.Link>
            <Nav.Link href="/chat">Chat</Nav.Link>
          </Nav>
        </Container>
      </Navbar>
        
        </>
        
    );
}

export default HeaderNavigation;
