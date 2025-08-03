import './App.css';

import { useState, useEffect } from 'react';

import Accordion from 'react-bootstrap/Accordion';
import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Table from 'react-bootstrap/Table';
import Modal from 'react-bootstrap/Modal';

export function App() {

  const [installmentNumber, setInstallmentNumber] = useState(0);
  const [interest, setInterest] = useState(0);
  const [financingValue, setFinancingValue] = useState(0);
  const [monthlyRate, setMonthlyRate] = useState(0);
  const [fgtsDownPayment, setFgtsDownPayment] = useState(0);
  const [propertyPrice, setPropertyPrice] = useState(0);
  
  const [installments, setInstallments] = useState<any[]>([]);
  const [fgtsTotal, setFgtsTotal] = useState(0);
  const [totalInstallmentSum, setTotalInstallmentSum] = useState(0);
  const [totalPayed, setTotalPayed] = useState(0);
  const [finalValue, setFinalValue] = useState(0);
  const [totalInterestSum, setTotalInterestSum] = useState(0);

  
  const [newAmortizationValue, setNewAmortizationValue] = useState(0);
  const [newAmortizationMonth, setNewAmortizationMonth] = useState(1);
  const [newAmortizationFgts, setNewAmortizationFgts] = useState(false);

  const [amortizationList, setAmortizationList] = useState<any[]>([]);

  const [showAmortizationModal, setShowAmortizationModal] = useState(false);

  const [calculating, setCalculating] = useState(false);

  const handleClose = () => setShowAmortizationModal(false);
  const handleShow = () => setShowAmortizationModal(true);

  const addAmortization = function () {
    console.log(newAmortizationFgts);
    amortizationList.push({
      value: newAmortizationValue,
      month: newAmortizationMonth,
      isFgts: newAmortizationFgts
    });

    amortizationList.sort((a, b) => {
      return a.month - b.month
    });

    setAmortizationList(amortizationList.slice());
    handleClose();
  };

  const removeAmortization = function (index: number) {
    amortizationList.splice(index, 1);
    setAmortizationList(amortizationList.slice());
  };

  const createAmortizationMap = function () {
    const amortizationMap = {};

    amortizationList.forEach(amortization => {
      if (amortizationMap[amortization.month]) {
        amortizationMap[amortization.month].push(amortization); 
      } else {
        amortizationMap[amortization.month] = [amortization];
      }
    });

    return amortizationMap;
  };

  const calculate = function () {
    setCalculating(true);
    let amortizationFgts = 0;
    const newInstallments = [];
    let installmentSum = 0;
    let interestSum = 0;
    let nonFgtsAmortization = 0;

    if (interest && financingValue && installmentNumber) {

      const amortizationMap = createAmortizationMap();

      const monthlyInterest = interest / (12*100);
      const monthlyAmortization = (financingValue/installmentNumber);
      
      let missingValue = financingValue;

      for (let i = 0; i < installmentNumber; i++) {
        const currentAmortization = monthlyAmortization > missingValue ? missingValue : monthlyAmortization;
        missingValue -= currentAmortization;

        let voluntaryAmortization = 0;
        if (amortizationMap[i+1]) {
          amortizationMap[i+1].forEach(amortization => {
            const validAmortization = amortization.value > missingValue ? missingValue : amortization.value;
            voluntaryAmortization += validAmortization;
            missingValue -= validAmortization;

            if (amortization.isFgts) {
              amortizationFgts += validAmortization;
            } else {
              nonFgtsAmortization += validAmortization;
            }
          });
        }

        const currentInterest = monthlyInterest * missingValue;
        const finalInstallmentValue = missingValue > 0 ? currentInterest + currentAmortization + monthlyRate : 0;

        installmentSum += finalInstallmentValue;
        interestSum += currentInterest;

        newInstallments.push({
          installmentNumber: i + 1,
          amortization: currentAmortization,
          missingValue: missingValue,
          interestValue: currentInterest,
          installmentValue: finalInstallmentValue,
          voluntaryAmortization: voluntaryAmortization
        });
      }

      setInstallments(newInstallments);
      setTotalInstallmentSum(installmentSum);
      setTotalInterestSum(interestSum);

    } else {
      setInstallments([]);
      setTotalInstallmentSum(0);
      setTotalInterestSum(0);
    }

    const calculatedTotalFgts = fgtsDownPayment + amortizationFgts;
    setFgtsTotal(calculatedTotalFgts);

    const downPayment = propertyPrice - financingValue - fgtsDownPayment;
    const calculatedTotalPayed = downPayment + installmentSum + nonFgtsAmortization;
    setTotalPayed(calculatedTotalPayed);
    setFinalValue(calculatedTotalPayed + calculatedTotalFgts);

    setCalculating(false);
  }

  return (
    <>
      <Container style={{ marginTop: '2em', marginBottom: '2em' }}>
        <p className="h2">Calculadora de Financiamento SAC</p>
        <Form>

          <p className="h4">Variáveis</p>

          <Row className="mb-3">
            <Form.Group as={Col} controlId="formGridParcelas">
              <Form.Label>Número de Parcelas</Form.Label>
              <Form.Control 
                type="number" 
                placeholder="" 
                value={installmentNumber} 
                onChange={(e) => setInstallmentNumber(Number(e.target.value)) }
              />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridJuros">
              <Form.Label>Juros Nominal (% a.a.)</Form.Label>
              <Form.Control 
                type="number" 
                step="0.01" 
                placeholder="" 
                value={interest} 
                onChange={(e) => setInterest(Number(e.target.value)) }
              />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridTaxa">
              <Form.Label>Taxa Fixa Mensal (R$)</Form.Label>
              <Form.Control 
                type="number" 
                step="0.01" 
                placeholder="" 
                value={monthlyRate} 
                onChange={(e) => setMonthlyRate(Number(e.target.value)) }
              />
            </Form.Group>
          </Row>

          <Row className="mb-3">
            <Form.Group as={Col} controlId="formGridValorImovel">
              <Form.Label>Valor do Imóvel (R$)</Form.Label>
              <Form.Control 
                type="number" 
                step="1000" 
                placeholder="" 
                value={propertyPrice} 
                onChange={(e) => setPropertyPrice(Number(e.target.value)) }
              />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridValorFinanciado">
              <Form.Label>Valor Financiado (R$)</Form.Label>
              <Form.Control 
                type="number" 
                step="1000" 
                placeholder="" 
                value={financingValue} 
                onChange={(e) => setFinancingValue(Number(e.target.value)) }
              />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridFGTS">
              <Form.Label>Entrada usando FGTS (R$)</Form.Label>
              <Form.Control 
                type="number" 
                step="1000" 
                placeholder=""
                value={fgtsDownPayment} 
                onChange={(e) => setFgtsDownPayment(Number(e.target.value)) }
              />
            </Form.Group>
          </Row>

          <hr />

          <p className="h4">Amortizações</p>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Mês</th>
                <th>Valor (R$)</th>
                <th>FGTS</th>
                <th>Remover</th>
              </tr>
            </thead>
            <tbody>
              {amortizationList.map((item, index) => (
                <tr key={'amor' + index}>
                  <td>{index}</td>
                  <td>{item.month}</td>
                  <td>{item.value.toFixed(2)}</td>
                  <td>{item.isFgts ? 'Sim' : 'Não'}</td>
                  <td>
                    <Button variant="danger" onClick={() => removeAmortization(index)}>
                      -
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Button variant="primary" onClick={handleShow}>
            +
          </Button>

          <hr />

          <Button variant="primary" onClick={calculate} disabled={calculating}>
            Calcular
          </Button>
        </Form>

        <hr />

        <p className="h4">Resultados</p>

        <Form>
          <Row className="mb-3">
            <Form.Group as={Col} controlId="formGridValorDesembolsado">
              <Form.Label>Valor desembolsado (R$)</Form.Label>
              <Form.Control value={totalPayed.toFixed(2)} type="number" placeholder="" disabled />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridValorPago">
              <Form.Label>Valor pago total (R$)</Form.Label>
              <Form.Control value={finalValue.toFixed(2)} type="number" placeholder="" disabled />
            </Form.Group>
          </Row>

          <Row className="mb-3">
            <Form.Group as={Col} controlId="formGridSomaParcelas">
              <Form.Label>Somatório das Parcelas (R$)</Form.Label>
              <Form.Control value={totalInstallmentSum.toFixed(2)} type="number" placeholder="" disabled />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridSomaJuros">
              <Form.Label>Valor pago de Juros (R$)</Form.Label>
              <Form.Control value={totalInterestSum.toFixed(2)} type="number" placeholder="" disabled />
            </Form.Group>

            <Form.Group as={Col} controlId="formGridSomaFgts">
              <Form.Label>Uso total do FGTS (R$)</Form.Label>
              <Form.Control type="number" placeholder="" value={fgtsTotal.toFixed(2)} disabled />
            </Form.Group>
          </Row>
        </Form>

        <Accordion defaultActiveKey="0">
          <Accordion.Item eventKey="0">
            <Accordion.Header>Parcelas</Accordion.Header>
            <Accordion.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mês</th>
                    <th>Amortização da Parcela (R$)</th>
                    <th>Resto da dívida (R$)</th>
                    <th>Juros (R$)</th>
                    <th>Valor da Parcela (R$)</th>
                    <th>Amortização voluntária (R$)</th>
                  </tr>
                </thead>
                <tbody>
                  {installments.map(item => (
                    <tr key={item.installmentNumber}>
                      <td>{item.installmentNumber}</td>
                      <td>{item.amortization.toFixed(2)}</td>
                      <td>{item.missingValue.toFixed(2)}</td>
                      <td>{item.interestValue.toFixed(2)}</td>
                      <td>{item.installmentValue.toFixed(2)}</td>
                      <td>{item.voluntaryAmortization ? item.voluntaryAmortization.toFixed(2) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Accordion.Body>
          </Accordion.Item>
          
        </Accordion>

        <hr />

        <p className="h3">Saiba mais</p>
        <p className="h4">Sobre as Variáveis</p>
        <p><span style={{ fontWeight: 'bold' }}>Número de parcelas:</span> Significa a quantidade de meses em que você quer dividir o pagamento da dívida. Cada parcela do financiamento possui um componente de amortização que é igual a (Valor financiado)/(Quantidade de meses). Perceba que quanto maior o número de parcelas, maior o Juros pago.</p>
        <p><span style={{ fontWeight: 'bold' }}>Juros Nominal:</span> É a taxa de Juros contratada no financiamento. Esse valor é diferente do juros efetivo, que considera todos os encargos e taxas bancárias. Cada parcela possui um componente de Juros calculado por (Juros Líquido/12) x (Restante da dívida) </p>
        <p><span style={{ fontWeight: 'bold' }}>Taxa fixa mensal:</span> Toda parcela do financiamento possui uma taxa bancária fixa e um componente chamado Cesh, que é um seguro habitacional. Essa taxa de seguro considera uma série de fatores, como a idade do contratante, por exemplo, e é bem difícil de ser calculado, além de ser dinâmico. Eu recomendo fazer uma simulação de finaciamento em algum site bancário, como o da caixa, e verificar a taxa fixa e calcular mais ou menos a média do valor do seguro. A possível variação nessa taxa não vai afetar significativamente o valor final dos cálculos.</p>            
        <p><span style={{ fontWeight: 'bold' }}>Valor do imóvel: </span> O valor de compra do imóvel </p>
        <p><span style={{ fontWeight: 'bold' }}>Valor financiado: </span> O valor que se deseja financiar </p>
        <p><span style={{ fontWeight: 'bold' }}>Entrada usado FGTS: </span> O valor que se deseja utilizar do FGTS para a entrada do imóvel </p>  

        <p className="h4">Sobre os Resultados</p>      
        <p><span style={{ fontWeight: 'bold' }}>Valor desembolsado:</span> É o valor total pago no fim do processo, sem considerar o FGTS utilizado </p>  
        <p><span style={{ fontWeight: 'bold' }}>Valor pago total:</span> É o valor total pago no fim do processo, mas esse considera o FGTS utilizado </p>
        <p><span style={{ fontWeight: 'bold' }}>Somatório das parcelas:</span> É o valor total da soma de todas as parcelas a serem pagas </p>
        <p><span style={{ fontWeight: 'bold' }}>Valor pago de Juros:</span> É o valor total da soma de todos os Juros pagos nas parcelas </p>
        <p><span style={{ fontWeight: 'bold' }}>Uso total do FGTS:</span> É a soma do FGTS utilizado na entrada e em todas as armotizações utilizando FGTS </p>

        <p className="h4">Sobre as Amortizações</p>
        <p>Durante o processo do financiamento, você pode fazer amortizações da dívida. Isso significa que você abate o montante restante da dívida e por consequência diminui a quantidade de parcelas a pagar. Esse é o tipo de amortização conhecida como "no prazo". Existe um método de amortização "na prestação" mas que não é recomendado pelo autor dessa calculadora. Você pode usar seu FGTS acumulado para fazer essas amortizações, mas uma vez feita a amortização, você só poderá realizar outra usando o FGTS em 2 anos. Amortizações sem usar o FGTS podem ser feitas a qualquer momento. </p>
        <p>Perceba que ao realizar amortizações, você vai ver uma queda no valor total pago e no valor total de Juros. Dependendo do valor das amortizações usando FGTS, você pode atingir um limiar em que o valor desembolsado é menor que o valor do imóvel. Isso significa que o valor usado do FGTS superou o valor pago em Juros.</p>
      </Container>

      <Modal show={showAmortizationModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Adicionar Amortização</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3" controlId="formAmortizationValue">
              <Form.Label>Valor da Amortização</Form.Label>
              <Form.Control 
                type="number" 
                placeholder="" step="100" 
                value={newAmortizationValue}
                onChange={(e) => setNewAmortizationValue(Number(e.target.value)) }
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formAmortizationMonth">
              <Form.Label>Mês</Form.Label>
              <Form.Control 
                type="number" 
                placeholder="" 
                step="1" 
                value={newAmortizationMonth} 
                onChange={(e) => setNewAmortizationMonth(Number(e.target.value)) }
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="formAmortizationFgts">
              <Form.Check 
                type="checkbox" 
                label="Amortização com FGTS" 
                checked={newAmortizationFgts} 
                onChange={(e) => setNewAmortizationFgts(e.target.checked)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Fechar
          </Button>
          <Button variant="primary" onClick={addAmortization}>
            Adicionar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
