import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Slider } from '../../components/ui/slider';
import { formatCurrency } from '../../lib/utils';
import { Calculator, TrendingUp, Calendar, Percent } from 'lucide-react';

const LoanCalculator = () => {
  const { api } = useAuth();
  const [amount, setAmount] = useState(100000);
  const [duration, setDuration] = useState(12);
  const [contributionTotal, setContributionTotal] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Fetch user's contribution total
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setContributionTotal(response.data.confirmed_contributions || 0);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };
    fetchStats();
  }, [api]);

  useEffect(() => {
    // Calculate whenever inputs change
    const calculate = async () => {
      try {
        const response = await api.get('/loans/calculator', {
          params: {
            amount,
            duration_months: duration,
            contribution_total: contributionTotal
          }
        });
        setResult(response.data);
      } catch (error) {
        console.error('Failed to calculate:', error);
      }
    };
    
    if (amount > 0) {
      calculate();
    }
  }, [amount, duration, contributionTotal, api]);

  const maxEligible = contributionTotal * 3;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl" data-testid="calculator-page">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Loan Calculator
          </h1>
          <p className="text-muted-foreground">
            Estimate your loan repayments based on your contributions
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                <Calculator className="h-5 w-5 text-primary" />
                Calculate Your Loan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Contribution Total */}
              <div className="form-group">
                <Label>Your Confirmed Contributions</Label>
                <Input
                  type="number"
                  value={contributionTotal}
                  onChange={(e) => setContributionTotal(parseFloat(e.target.value) || 0)}
                  className="h-11 currency"
                  data-testid="contribution-input"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Max eligible loan: {formatCurrency(maxEligible)}
                </p>
              </div>

              {/* Loan Amount */}
              <div className="form-group">
                <div className="flex justify-between items-center mb-2">
                  <Label>Loan Amount</Label>
                  <span className="text-lg font-bold currency">{formatCurrency(amount)}</span>
                </div>
                <Slider
                  value={[amount]}
                  onValueChange={(value) => setAmount(value[0])}
                  min={10000}
                  max={Math.max(maxEligible, 100000)}
                  step={10000}
                  className="py-4"
                  data-testid="amount-slider"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formatCurrency(10000)}</span>
                  <span>{formatCurrency(Math.max(maxEligible, 100000))}</span>
                </div>
              </div>

              {/* Duration */}
              <div className="form-group">
                <div className="flex justify-between items-center mb-2">
                  <Label>Repayment Duration</Label>
                  <span className="text-lg font-bold">{duration} months</span>
                </div>
                <Slider
                  value={[duration]}
                  onValueChange={(value) => setDuration(value[0])}
                  min={3}
                  max={24}
                  step={3}
                  className="py-4"
                  data-testid="duration-slider"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>3 months</span>
                  <span>24 months</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Result Card */}
          <Card className={result?.is_eligible ? 'border-accent/50' : 'border-destructive/50'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                <TrendingUp className="h-5 w-5 text-accent" />
                Repayment Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {result && (
                <div className="space-y-6">
                  {/* Eligibility Status */}
                  <div className={`p-4 rounded-lg ${result.is_eligible ? 'bg-accent/10' : 'bg-destructive/10'}`}>
                    <p className={`font-medium ${result.is_eligible ? 'text-accent' : 'text-destructive'}`}>
                      {result.is_eligible 
                        ? '✓ You are eligible for this loan' 
                        : `✗ Amount exceeds eligibility (Max: ${formatCurrency(result.max_eligible_loan)})`}
                    </p>
                  </div>

                  {/* Monthly Payment */}
                  <div className="text-center py-4 border-b border-border">
                    <p className="text-sm text-muted-foreground mb-1">Monthly Payment</p>
                    <p className="text-4xl font-bold currency text-primary">
                      {formatCurrency(result.monthly_payment)}
                    </p>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <TrendingUp className="h-4 w-4" />
                        <span className="text-sm">Principal</span>
                      </div>
                      <p className="text-lg font-semibold currency">{formatCurrency(result.amount)}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <Percent className="h-4 w-4" />
                        <span className="text-sm">Interest Rate</span>
                      </div>
                      <p className="text-lg font-semibold">{result.interest_rate}% p.a.</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">Duration</span>
                      </div>
                      <p className="text-lg font-semibold">{result.duration_months} months</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <TrendingUp className="h-4 w-4" />
                        <span className="text-sm">Total Interest</span>
                      </div>
                      <p className="text-lg font-semibold currency">{formatCurrency(result.total_interest)}</p>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Total Repayment</span>
                      <span className="text-2xl font-bold currency">{formatCurrency(result.total_repayment)}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Card */}
        <Card className="bg-muted/30">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
              How Loan Eligibility Works
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Your maximum loan amount is <strong>3x your confirmed contributions</strong></li>
              <li>• Only admin-approved contributions count towards eligibility</li>
              <li>• Interest is calculated at <strong>5% per annum</strong></li>
              <li>• You can only have one active loan at a time</li>
              <li>• Repayments can be deducted from future contributions</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default LoanCalculator;
