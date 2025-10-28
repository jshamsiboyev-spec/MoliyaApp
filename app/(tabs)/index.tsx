import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  FlatList,
  useColorScheme,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Translations
const translations = {
  uz_latn: {
    appTitle: "Moliyaviy Boshqaruv",
    balance: "Joriy Balans",
    income: "Kirim",
    expense: "Xarajat",
    amount: "Miqdor",
    note: "Izoh",
    add: "Qo'shish",
    cancel: "Bekor qilish",
    history: "Tarix",
    debts: "Qarzlar",
    calculator: "Kalkulyator",
    settings: "Sozlamalar",
    language: "Til",
    theme: "Tema",
    currency: "Valyuta",
    person: "Ism",
    debt: "Qarz",
    loan: "Nasiya",
    total: "Jami",
    date: "Sana",
    light: "Oq tema",
    dark: "Qora tema",
    system: "Tizim",
    delete: "O'chirish",
    confirmDelete: "Ishonchingiz komilmi?",
    errorTitle: "Xato",
    fillAllFields: "Barcha maydonlarni to'ldiring",
    enterAmount: "Miqdorni kiriting",
  },
  uz_cyrl: {
    appTitle: "Молиявий Бошқарув",
    balance: "Жорий Баланс",
    income: "Кирим",
    expense: "Харажат",
    amount: "Миқдор",
    note: "Изоҳ",
    add: "Қўшиш",
    cancel: "Бекор қилиш",
    history: "Тарих",
    debts: "Қарзлар",
    calculator: "Калькулятор",
    settings: "Созламалар",
    language: "Тил",
    theme: "Тема",
    currency: "Валюта",
    person: "Исм",
    debt: "Қарз",
    loan: "Насия",
    total: "Жами",
    date: "Сана",
    light: "Оқ тема",
    dark: "Қора тема",
    system: "Тизим",
    delete: "Ўчириш",
    confirmDelete: "Ишончингиз комилми?",
    errorTitle: "Хато",
    fillAllFields: "Барча майдонларни тўлдиринг",
    enterAmount: "Миқдорни киритинг",
  },
  ru: {
    appTitle: "Финансовый Менеджер",
    balance: "Текущий Баланс",
    income: "Доход",
    expense: "Расход",
    amount: "Сумма",
    note: "Примечание",
    add: "Добавить",
    cancel: "Отмена",
    history: "История",
    debts: "Долги",
    calculator: "Калькулятор",
    settings: "Настройки",
    language: "Язык",
    theme: "Тема",
    currency: "Валюта",
    person: "Имя",
    debt: "Долг",
    loan: "Заём",
    total: "Итого",
    date: "Дата",
    light: "Светлая",
    dark: "Тёмная",
    system: "Система",
    delete: "Удалить",
    confirmDelete: "Вы уверены?",
    errorTitle: "Ошибка",
    fillAllFields: "Заполните все поля",
    enterAmount: "Введите сумму",
  },
  en: {
    appTitle: "Finance Manager",
    balance: "Current Balance",
    income: "Income",
    expense: "Expense",
    amount: "Amount",
    note: "Note",
    add: "Add",
    cancel: "Cancel",
    history: "History",
    debts: "Debts",
    calculator: "Calculator",
    settings: "Settings",
    language: "Language",
    theme: "Theme",
    currency: "Currency",
    person: "Name",
    debt: "Debt",
    loan: "Loan",
    total: "Total",
    date: "Date",
    light: "Light",
    dark: "Dark",
    system: "System",
    delete: "Delete",
    confirmDelete: "Are you sure?",
    errorTitle: "Error",
    fillAllFields: "Fill all fields",
    enterAmount: "Enter amount",
  },
};

const currencies = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  RUB: { symbol: '₽', name: 'Russian Ruble' },
  GBP: { symbol: '£', name: 'British Pound' },
  UZS: { symbol: 'soʻm', name: "O'zbek So'mi" },
};

export default function FinanceApp() {
  const systemColorScheme = useColorScheme();
  const [language, setLanguage] = useState('uz_latn');
  const [themeMode, setThemeMode] = useState('system');
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  
  const [balances, setBalances] = useState({
    USD: 0, EUR: 0, RUB: 0, GBP: 0, UZS: 0,
  });
  
  const [transactions, setTransactions] = useState([]);
  const [debts, setDebts] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [person, setPerson] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcValue, setCalcValue] = useState(null);
  const [calcOperator, setCalcOperator] = useState(null);
  const [calcWaitingForOperand, setCalcWaitingForOperand] = useState(false);

  const t = translations[language];
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');

  const colors = isDark ? {
    bg: '#1a1a2e',
    card: '#16213e',
    text: '#ffffff',
    textSecondary: '#a0a0a0',
    border: '#2d3561',
    primary: '#3b82f6',
    success: '#10b981',
    danger: '#ef4444',
  } : {
    bg: '#f0f4f8',
    card: '#ffffff',
    text: '#1a202c',
    textSecondary: '#718096',
    border: '#e2e8f0',
    primary: '#3b82f6',
    success: '#10b981',
    danger: '#ef4444',
  };

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  // Save data
  useEffect(() => {
    saveData();
  }, [balances, transactions, debts, language, themeMode]);

  const loadData = async () => {
    try {
      const savedBalances = await AsyncStorage.getItem('balances');
      const savedTransactions = await AsyncStorage.getItem('transactions');
      const savedDebts = await AsyncStorage.getItem('debts');
      const savedLanguage = await AsyncStorage.getItem('language');
      const savedTheme = await AsyncStorage.getItem('theme');

      if (savedBalances) setBalances(JSON.parse(savedBalances));
      if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
      if (savedDebts) setDebts(JSON.parse(savedDebts));
      if (savedLanguage) setLanguage(savedLanguage);
      if (savedTheme) setThemeMode(savedTheme);
    } catch (error) {
      console.log('Error loading data:', error);
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem('balances', JSON.stringify(balances));
      await AsyncStorage.setItem('transactions', JSON.stringify(transactions));
      await AsyncStorage.setItem('debts', JSON.stringify(debts));
      await AsyncStorage.setItem('language', language);
      await AsyncStorage.setItem('theme', themeMode);
    } catch (error) {
      console.log('Error saving data:', error);
    }
  };

  const addTransaction = (type) => {
    if (!amount || isNaN(parseFloat(amount))) {
      Alert.alert(t.errorTitle, t.enterAmount);
      return;
    }
    
    const value = parseFloat(amount);
    const newTransaction = {
      id: Date.now().toString(),
      type,
      amount: value,
      currency: selectedCurrency,
      note,
      date: new Date().toLocaleString(),
    };
    
    setTransactions([newTransaction, ...transactions]);
    
    setBalances(prev => ({
      ...prev,
      [selectedCurrency]: prev[selectedCurrency] + (type === 'income' ? value : -value),
    }));
    
    setAmount('');
    setNote('');
    setShowModal(false);
  };

  const addDebt = (type) => {
    if (!amount || !person || isNaN(parseFloat(amount))) {
      Alert.alert(t.errorTitle, t.fillAllFields);
      return;
    }
    
    const value = parseFloat(amount);
    const newDebt = {
      id: Date.now().toString(),
      person,
      type,
      amount: value,
      currency: selectedCurrency,
      date: new Date().toLocaleString(),
    };
    
    setDebts([newDebt, ...debts]);
    setAmount('');
    setPerson('');
    setShowModal(false);
  };

  const deleteTransaction = (id) => {
    Alert.alert(
      t.delete,
      t.confirmDelete,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: () => {
            const trans = transactions.find(t => t.id === id);
            if (trans) {
              setBalances(prev => ({
                ...prev,
                [trans.currency]: prev[trans.currency] - (trans.type === 'income' ? trans.amount : -trans.amount),
              }));
              setTransactions(transactions.filter(t => t.id !== id));
            }
          },
        },
      ]
    );
  };

  const deleteDebt = (id) => {
    Alert.alert(
      t.delete,
      t.confirmDelete,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: () => setDebts(debts.filter(d => d.id !== id)),
        },
      ]
    );
  };

  // Calculator functions
  const calcInput = (num) => {
    if (calcWaitingForOperand) {
      setCalcDisplay(String(num));
      setCalcWaitingForOperand(false);
    } else {
      setCalcDisplay(calcDisplay === '0' ? String(num) : calcDisplay + num);
    }
  };

  const calcOperation = (op) => {
    const value = parseFloat(calcDisplay);
    
    if (calcValue === null) {
      setCalcValue(value);
    } else if (calcOperator) {
      const result = calcOperator === '+' ? calcValue + value :
                     calcOperator === '-' ? calcValue - value :
                     calcOperator === '*' ? calcValue * value :
                     calcValue / value;
      setCalcDisplay(String(result));
      setCalcValue(result);
    }
    
    setCalcWaitingForOperand(true);
    setCalcOperator(op);
  };

  const calcEquals = () => {
    const value = parseFloat(calcDisplay);
    
    if (calcOperator && calcValue !== null) {
      const result = calcOperator === '+' ? calcValue + value :
                     calcOperator === '-' ? calcValue - value :
                     calcOperator === '*' ? calcValue * value :
                     calcValue / value;
      setCalcDisplay(String(result));
      setCalcValue(null);
      setCalcOperator(null);
      setCalcWaitingForOperand(true);
    }
  };

  const calcClear = () => {
    setCalcDisplay('0');
    setCalcValue(null);
    setCalcOperator(null);
    setCalcWaitingForOperand(false);
  };

  const getTotalDebts = () => {
    return Object.keys(currencies).map(curr => {
      const total = debts
        .filter(d => d.currency === curr)
        .reduce((sum, d) => sum + (d.type === 'debt' ? -d.amount : d.amount), 0);
      return { currency: curr, total };
    }).filter(item => item.total !== 0);
  };

  const renderDashboard = () => (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>💰 {t.balance}</Text>
        <View style={styles.balanceGrid}>
          {Object.keys(currencies).map(curr => (
            <View key={curr} style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
              <Text style={styles.balanceCurrency}>{currencies[curr].name}</Text>
              <Text style={styles.balanceAmount}>
                {currencies[curr].symbol} {balances[curr].toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.success }]}
          onPress={() => { setModalType('income'); setShowModal(true); }}
        >
          <Text style={styles.actionButtonText}>+ {t.income}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.danger }]}
          onPress={() => { setModalType('expense'); setShowModal(true); }}
        >
          <Text style={styles.actionButtonText}>− {t.expense}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>📊 {t.history}</Text>
        {transactions.slice(0, 5).map(trans => (
          <TouchableOpacity
            key={trans.id}
            style={[styles.transactionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onLongPress={() => deleteTransaction(trans.id)}
          >
            <View style={{flex: 1}}>
              <Text style={[styles.transactionType, { color: colors.text }]}>
                {trans.type === 'income' ? t.income : t.expense}
              </Text>
              <Text style={[styles.transactionNote, { color: colors.textSecondary }]}>{trans.note}</Text>
              <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>{trans.date}</Text>
            </View>
            <Text style={[styles.transactionAmount, { color: trans.type === 'income' ? colors.success : colors.danger }]}>
              {trans.type === 'income' ? '+' : '−'}{currencies[trans.currency].symbol}{trans.amount}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderHistory = () => (
    <FlatList
      data={transactions}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.container}
      renderItem={({ item: trans }) => (
        <TouchableOpacity
          style={[styles.transactionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onLongPress={() => deleteTransaction(trans.id)}
        >
          <View style={{flex: 1}}>
            <Text style={[styles.transactionType, { color: colors.text }]}>
              {trans.type === 'income' ? t.income : t.expense}
            </Text>
            <Text style={[styles.transactionNote, { color: colors.textSecondary }]}>{trans.note}</Text>
            <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>{trans.date}</Text>
          </View>
          <Text style={[styles.transactionAmount, { color: trans.type === 'income' ? colors.success : colors.danger }]}>
            {trans.type === 'income' ? '+' : '−'}{currencies[trans.currency].symbol}{trans.amount}
          </Text>
        </TouchableOpacity>
      )}
    />
  );

  const renderDebts = () => {
    const totals = getTotalDebts();
    
    return (
      <ScrollView style={styles.container}>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => { setModalType('debt'); setShowModal(true); }}
        >
          <Text style={styles.addButtonText}>+ {t.add}</Text>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>💵 {t.total}</Text>
          {totals.map(item => (
            <View key={item.currency} style={[styles.totalCard, { backgroundColor: item.total < 0 ? colors.danger : colors.success }]}>
              <Text style={styles.totalText}>
                {currencies[item.currency].name}: {currencies[item.currency].symbol}{Math.abs(item.total).toFixed(2)}
                {item.total < 0 ? ' (Qarz)' : ' (Nasiya)'}
              </Text>
            </View>
          ))}
        </View>

        {debts.map(debt => (
          <TouchableOpacity
            key={debt.id}
            style={[styles.debtCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onLongPress={() => deleteDebt(debt.id)}
          >
            <View style={{flex: 1}}>
              <Text style={[styles.debtPerson, { color: colors.text }]}>{debt.person}</Text>
              <Text style={[styles.debtType, { color: colors.textSecondary }]}>
                {debt.type === 'debt' ? t.debt : t.loan}
              </Text>
              <Text style={[styles.debtDate, { color: colors.textSecondary }]}>{debt.date}</Text>
            </View>
            <Text style={[styles.debtAmount, { color: debt.type === 'debt' ? colors.danger : colors.success }]}>
              {debt.type === 'debt' ? '−' : '+'}{currencies[debt.currency].symbol}{debt.amount}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderCalculator = () => (
    <View style={[styles.container, styles.calcContainer]}>
      <View style={[styles.calcDisplay, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.calcDisplayText, { color: colors.text }]}>{calcDisplay}</Text>
      </View>
      <View style={styles.calcButtons}>
        {[
          ['7', '8', '9', '/'],
          ['4', '5', '6', '*'],
          ['1', '2', '3', '-'],
          ['0', '.', '=', '+'],
        ].map((row, i) => (
          <View key={i} style={styles.calcRow}>
            {row.map(btn => (
              <TouchableOpacity
                key={btn}
                style={[styles.calcButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => {
                  if (btn === '=') calcEquals();
                  else if (['+', '-', '*', '/'].includes(btn)) calcOperation(btn);
                  else if (btn === '.') setCalcDisplay(calcDisplay + '.');
                  else calcInput(btn);
                }}
              >
                <Text style={[styles.calcButtonText, { color: colors.text }]}>{btn}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
        <TouchableOpacity
          style={[styles.calcButton, styles.calcClearButton, { backgroundColor: colors.danger }]}
          onPress={calcClear}
        >
          <Text style={[styles.calcButtonText, { color: '#fff' }]}>C</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSettings = () => (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🌐 {t.language}</Text>
        <View style={styles.settingGrid}>
          {[
            { key: 'uz_latn', label: "O'zbekcha (Lotin)" },
            { key: 'uz_cyrl', label: "Ўзбекча (Кирилл)" },
            { key: 'ru', label: 'Русский' },
            { key: 'en', label: 'English' },
          ].map(lang => (
            <TouchableOpacity
              key={lang.key}
              style={[
                styles.settingButton,
                { 
                  backgroundColor: language === lang.key ? colors.primary : colors.card, 
                  borderColor: colors.border 
                },
              ]}
              onPress={() => setLanguage(lang.key)}
            >
              <Text style={[styles.settingButtonText, { color: language === lang.key ? '#fff' : colors.text }]}>
                {lang.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🎨 {t.theme}</Text>
        <View style={styles.settingGrid}>
          {['light', 'dark', 'system'].map(theme => (
            <TouchableOpacity
              key={theme}
              style={[
                styles.settingButton,
                { 
                  backgroundColor: themeMode === theme ? colors.primary : colors.card, 
                  borderColor: colors.border 
                },
              ]}
              onPress={() => setThemeMode(theme)}
            >
              <Text style={[styles.settingButtonText, { color: themeMode === theme ? '#fff' : colors.text }]}>
                {t[theme]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderModal = () => {
    const isDebt = modalType === 'debt';
    
    return (
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {isDebt ? t.debts : (modalType === 'income' ? t.income : t.expense)}
            </Text>

            {isDebt && (
              <TextInput
                style={[styles.input, { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }]}
                placeholder={t.person}
                placeholderTextColor={colors.textSecondary}
                value={person}
                onChangeText={setPerson}
              />
            )}

            <TextInput
              style={[styles.input, { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }]}
              placeholder={t.amount}
              placeholderTextColor={colors.textSecondary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            {!isDebt && (
              <TextInput
                style={[styles.input, { backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }]}
                placeholder={t.note}
                placeholderTextColor={colors.textSecondary}
                value={note}
                onChangeText={setNote}
              />
            )}

            <View style={styles.currencySelector}>
              {Object.keys(currencies).map(curr => (
                <TouchableOpacity
                  key={curr}
                  style={[
                    styles.currencyButton,
                    { 
                      backgroundColor: selectedCurrency === curr ? colors.primary : colors.bg, 
                      borderColor: colors.border 
                    },
                  ]}
                  onPress={() => setSelectedCurrency(curr)}
                >
                  <Text style={[styles.currencyButtonText, { color: selectedCurrency === curr ? '#fff' : colors.text }]}>
                    {curr}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {isDebt ? (
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: colors.danger }]}
                  onPress={() => addDebt('debt')}
                >
                  <Text style={styles.modalButtonText}>{t.debt}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: colors.success }]}
                  onPress={() => addDebt('loan')}
                >
                  <Text style={styles.modalButtonText}>{t.loan}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary, marginBottom: 0 }]}
                onPress={() => addTransaction(modalType)}
              >
                <Text style={styles.modalButtonText}>{t.add}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.textSecondary }]}
              onPress={() => {
                setShowModal(false);
                setAmount('');
                setNote('');
                setPerson('');
              }}
            >
              <Text style={styles.modalButtonText}>{t.cancel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={[styles.app, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerText}>💰 {t.appTitle}</Text>
      </View>

      <View style={[styles.navigation, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {[
          { key: 'dashboard', label: t.balance, icon: '💰' },
          { key: 'history', label: t.history, icon: '📊' },
          { key: 'debts', label: t.debts, icon: '👥' },
          { key: 'calculator', label: t.calculator, icon: '🔢' },
          { key: 'settings', label: t.settings, icon: '⚙️' },
        ].map(item => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.navButton,
              { backgroundColor: currentScreen === item.key ? colors.primary : 'transparent' },
            ]}
            onPress={() => setCurrentScreen(item.key)}
          >
            <Text style={styles.navIcon}>{item.icon}</Text>
            <Text style={[styles.navText, { color: currentScreen === item.key ? '#fff' : colors.text }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {currentScreen === 'dashboard' && renderDashboard()}
        {currentScreen === 'history' && renderHistory()}
        {currentScreen === 'debts' && renderDebts()}
        {currentScreen === 'calculator' && renderCalculator()}
        {currentScreen === 'settings' && renderSettings()}
      </View>

      {renderModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  navigation: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 5,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 2,
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  navText: {
    fontSize: 10,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  balanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  balanceCard: {
    width: '48%',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },
  balanceCurrency: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  balanceAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  transactionNote: {
    fontSize: 14,
    marginTop: 3,
  },
  transactionDate: {
    fontSize: 12,
    marginTop: 3,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalCard: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  totalText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  debtCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  debtPerson: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  debtType: {
    fontSize: 14,
    marginTop: 3,
  },
  debtDate: {
    fontSize: 12,
    marginTop: 3,
  },
  debtAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  calcContainer: {
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  calcDisplay: {
    padding: 30,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'flex-end',
    borderWidth: 1,
  },
  calcDisplayText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  calcButtons: {
    gap: 10,
  },
  calcRow: {
    flexDirection: 'row',
    gap: 10,
  },
  calcButton: {
    flex: 1,
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  calcButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  calcClearButton: {
    marginTop: 10,
  },
  settingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  settingButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
  settingButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    padding: 25,
    borderRadius: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 15,
    fontSize: 16,
  },
  currencySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  currencyButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
  },
  currencyButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});