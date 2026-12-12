import { useEffect, useState } from 'react';
import { Card, CardBody, Row, Col, Alert } from 'reactstrap';
import api, { getError } from '../api';
import { CustomerLayout, SidebarLayout } from './Layouts';

// Loads the data of a role-protected API route (A-M1F4)
function useRoleData(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api
      .get(url)
      .then((response) => setData(response.data))
      .catch((err) => setError(getError(err)));
  }, [url]);
  return { data, error };
}

function Welcome({ data, error, roleText }) {
  return (
    <Card className="vg-card">
      <CardBody>
        {error && <Alert color="danger">{error}</Alert>}
        {!error && <p className="mb-1">{data ? data.message : 'Loading...'}</p>}
        <p className="text-muted small mb-0">You are logged in as {roleText}.</p>
      </CardBody>
    </Card>
  );
}

// Customer first page (S-03 Venues list, completed in Course Project 2)
export function CustomerHome() {
  const result = useRoleData('/customer/home');
  return (
    <CustomerLayout>
      <h1 className="page-title">Venues</h1>
      <Welcome {...result} roleText="a Customer" />
    </CustomerLayout>
  );
}

// Venue Owner first page (S-11 Owner dashboard, completed in Course Project 2)
export function OwnerDashboard() {
  const result = useRoleData('/owner/dashboard');
  return (
    <SidebarLayout links={['Dashboard', 'My venues', 'Profile']}>
      <h1 className="page-title">My dashboard</h1>
      <Welcome {...result} roleText="a Venue Owner" />
    </SidebarLayout>
  );
}

// Admin first page (S-14 Admin dashboard, completed in Course Project 2)
export function AdminDashboard() {
  const result = useRoleData('/admin/dashboard');
  const { data } = result;
  return (
    <SidebarLayout links={['Dashboard & Reports', 'Venue approvals']}>
      <h1 className="page-title">Dashboard &amp; Reports</h1>
      <Row className="g-3 mb-3">
        <Col sm="6">
          <Card className="vg-card">
            <CardBody>
              <div className="text-muted small">Customers</div>
              <div className="stat">{data ? data.customers : '–'}</div>
            </CardBody>
          </Card>
        </Col>
        <Col sm="6">
          <Card className="vg-card">
            <CardBody>
              <div className="text-muted small">Venue owners</div>
              <div className="stat">{data ? data.owners : '–'}</div>
            </CardBody>
          </Card>
        </Col>
      </Row>
      <Welcome {...result} roleText="the Admin" />
    </SidebarLayout>
  );
}
