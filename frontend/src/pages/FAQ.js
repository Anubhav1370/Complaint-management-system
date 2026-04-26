import React, { useMemo, useState } from 'react';
import { Container, Row, Col, Card, Form, Accordion, Badge, InputGroup } from 'react-bootstrap';
import { FaSearch, FaQuestionCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { FAQ_ITEMS, FAQ_CATEGORIES } from '../data/faqData';

export default function FAQ() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const okCat = !cat || item.category === cat;
      const okSearch =
        !s ||
        item.q.toLowerCase().includes(s) ||
        item.a.toLowerCase().includes(s) ||
        item.category.toLowerCase().includes(s);
      return okCat && okSearch;
    });
  }, [q, cat]);

  return (
    <div className="min-vh-100 bg-light py-5">
      <Container>
        <Row className="mb-4">
          <Col lg={8}>
            <h1 className="fw-bold display-6 mb-2">
              <FaQuestionCircle className="me-2 text-primary" />
              Frequently Asked Questions
            </h1>
            <p className="text-muted lead mb-0">
              Complaint Management System — search {FAQ_ITEMS.length}+ answers by keyword or category.
            </p>
          </Col>
        </Row>

        <Card className="border-0 shadow-sm rounded-4 mb-4">
          <Card.Body className="p-4">
            <Row className="g-3">
              <Col md={8}>
                <InputGroup size="lg">
                  <InputGroup.Text className="bg-white border-end-0">
                    <FaSearch className="text-muted" />
                  </InputGroup.Text>
                  <Form.Control
                    className="border-start-0"
                    placeholder="Search questions or answers…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={4}>
                <Form.Select size="lg" value={cat} onChange={(e) => setCat(e.target.value)}>
                  <option value="">All categories</option>
                  {FAQ_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="border-0 shadow-sm rounded-4">
          <Card.Body className="p-4">
            {filtered.length === 0 ? (
              <div className="text-center text-muted py-5">No questions match your filters.</div>
            ) : (
              <Accordion alwaysOpen>
                {filtered.map((item, idx) => (
                  <Accordion.Item eventKey={String(item.id)} key={item.id} className="border-0 border-bottom">
                    <Accordion.Header className="px-0">
                      <span className="me-2">
                        <Badge bg="light" text="dark" className="fw-normal">
                          {item.category}
                        </Badge>
                      </span>
                      {item.q}
                    </Accordion.Header>
                    <Accordion.Body className="text-muted pt-0">{item.a}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            )}
          </Card.Body>
        </Card>

        <div className="text-center mt-4">
          <Link to="/" className="text-decoration-none">
            ← Back to Home
          </Link>
        </div>
      </Container>
    </div>
  );
}
