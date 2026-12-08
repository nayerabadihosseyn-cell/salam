import unittest
from math_core.line import direction, line_value, number
from labs.line import render

class LabTests(unittest.TestCase):
    def test_finite_range_and_persian_digits(self):
        self.assertEqual(number('۲', 1), 2)
        for val in ('nan', 'inf', '21', 'oops'):
            self.assertEqual(number(val, 1), 1)

    def test_line_math(self):
        self.assertEqual(line_value(-2, 3, -5), 13)
        self.assertEqual(line_value(-2, 3, 5), -7)
        self.assertEqual(direction(1), 'صعودی')
        self.assertEqual(direction(-1), 'نزولی')
        self.assertEqual(direction(0), 'افقی')

    def test_graph_and_direction(self):
        page = render('m=-2&b=3')
        self.assertIn('y = -2x + 3', page)
        self.assertIn('نزولی', page)
        self.assertIn('y1="-240.0"', page)
        self.assertIn('y2="360.0"', page)
        self.assertIn('افقی', render('m=0&b=-1'))
        self.assertIn('y = 0x − 1', render('m=0&b=-1'))

if __name__ == '__main__':
    unittest.main()
