import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../css/tailwind.css';
import '../../css/fonts.css';
import JSZip from 'jszip';
import { mkConfig, generateCsv, download } from "export-to-csv";
import { flatten } from "flat";
import { useMaterialReactTable, MaterialReactTable } from 'material-react-table';
import { TableContainer, Paper, Button, TextField, FormControl, InputLabel, Select, MenuItem, Tooltip } from '@mui/material';
import Box from '@mui/material/Box';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Dailogbox from '../InvoiceStatus/Dailogbox';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import PropTypes from 'prop-types';

const csvConfig = mkConfig({
  fieldSeparator: ",",
  decimalSeparator: ".",
  useKeysAsHeaders: true,
  ignoreEmptyRows: true,
});

function App(props) {
    const [invoices, setInvoices] = useState([]);
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [vendorNumber, setVendorNumber] = useState('');
    const [invoiceStatus, setInvoiceStatus] = useState('');
    const [airline, setAirline] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [today, last30Days] = getTodayAndLast30Days();
    const [open, setOpen] = useState(false);
    const [cleared, setCleared] = useState(false);
    const [timeLeft, setTimeLeft] = useState(5 * 60);
   
    const flag = props.flag;
   
    const navigate = useNavigate();
    const baseUrl = process.env.REACT_APP_BASE_URL;
    const TokenUrl = process.env.REACT_APP_TOKEN_URL;
    const statusOptions = [
      { value: '', label: 'All Status' },
      { value: 'SUBMITTED', label: 'Submitted' },
      { value: 'AWAITING BUSINESS APPROVAL', label: 'Awaiting Business Approval' },
      { value: 'AWAITING FINANCE APPROVAL', label: 'Awaiting Finance Approval' },
      { value: 'AWAITING PAYMENT', label: 'Awaiting Payment' },
      { value: 'PAID', label: 'Paid' },
      { value: 'REJECTED', label: 'Rejected' }
    ];

    const airlineOptions = [
        { value: '', label: 'Both' },
        { value: '1000', label: 'Air India' },
        { value: '1100', label: 'Air India Express' }
    ];

    useEffect(() => {
        let timeoutTimer;

        const resetTimer = () => {
            setTimeLeft(5 * 60);
        };

        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keydown', resetTimer);

        timeoutTimer = setInterval(() => {
            setTimeLeft((prevTime) => {
                if (prevTime === 0) {
                    axios.get(`${baseUrl}/logout`);
                    alert('You are being logged out!!');
                    axios.get(`${baseUrl}/login`);
                    clearInterval(timeoutTimer);
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => {
            clearInterval(timeoutTimer);
            window.removeEventListener('mousemove', resetTimer);
            window.removeEventListener('keydown', resetTimer);
        };
    }, []);

    useEffect(() => {
        if (cleared) {
            const timeout = setTimeout(() => {
                setCleared(false);
            }, 1500);
            return () => clearTimeout(timeout);
        }
        return () => {};
    }, [cleared]);

    const handleExportAllData = () => {
        const fieldsToKeep = [
            'DpDocId',
            'UInvoiceNumber',
            'UInvoiceDate',
            'UInvoiceAmount',
            'UInvoiceCurrency',
            'UOrderID',
            'InvoiceNumber',
            'InvoiceDate',
            'TotalInvovalue',
            'InvoiceCurrency',
            'SubmissionDate',
            'PoNumber',
            'TDSDeducted',
            'GSTAmount',
            'NetPayableAmount',
            'InvoiceStatus',
            'PaymentDate',
            'BankUTRNumber',
            'CompanyCode'
        ];

        const filteredInvoices = invoices.map(invoice => {
            return Object.fromEntries(
                Object.entries(invoice).filter(([key]) => fieldsToKeep.includes(key))
            )
        });

        const csv = generateCsv(csvConfig)(filteredInvoices.map((el) => flatten(el)));
        download(csvConfig)(csv);
    };

    function getTodayAndLast30Days() {
        const today = new Date();
        const last30Days = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
       
        const todayFormatted = today.getFullYear().toString() +
                              (today.getMonth() + 1).toString().padStart(2, '0') +
                              today.getDate().toString().padStart(2, '0');
       
        const last30DaysFormatted = last30Days.getFullYear().toString() +
                                   (last30Days.getMonth() + 1).toString().padStart(2, '0') +
                                   last30Days.getDate().toString().padStart(2, '0');
       
        return [todayFormatted, last30DaysFormatted];
    }

    function formatInvoiceDates(newData) {
        const formatDate = (dateString) => dateString.replace(/(\d{4})(\d{2})(\d{2})/, '$3/$2/$1');
   
        newData.forEach((invoice) => {
            invoice.InvoiceDate = formatDate(invoice.InvoiceDate);
            invoice.UInvoiceDate = formatDate(invoice.UInvoiceDate);
            invoice.SubmissionDate = formatDate(invoice.SubmissionDate);
            invoice.PaymentDate = formatDate(invoice.PaymentDate);
        });
    }

    const fetchInvoices = async (invoiceNumber, invoiceStatus,  airline, startDate, endDate) => {
        try {
            let A, B, C, D;
           
            if (startDate) {
                A = startDate.replaceAll('-', '');
            } else {
                A = '';
            }

            if (endDate) {
                B = endDate.replaceAll('-', '');
            } else {
                B = '';
            }

            if ((!invoiceNumber || invoiceNumber === '') &&
                (!invoiceStatus || invoiceStatus === '') &&
                (!airline || airline === '') &&
                A === '' && B === '') {
                D = today;
                C = last30Days;
            }

            const tokenResponse = await axios.get(`${TokenUrl}`);
            const response = await axios.get(`${baseUrl}/invoicestatus/getinvoice`,
                {
                    headers: {
                        "Authorization": `Bearer ${tokenResponse.data.token}`,
                    },
                    params: {
                        InvoiceNumber: invoiceNumber || '',
                        InvoiceStatus: invoiceStatus || '',
                        Airline: airline || '',
                        StartDate: A || '',
                        EndDate: B || '',
                        Last30Days: C || '',
                        Today: D || '',
                    }
                });
           
            const newData = response.data;
            formatInvoiceDates(newData);
            setInvoices(newData);
        } catch (error) {
            console.error('Failed to fetch invoices', error);
            navigate('/404', { replace: true });
        }
    };

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };
   
    useEffect(() => {
        if (!props?.loading) {
            fetchInvoices('', '', '', '', '');
        }
    }, [props?.loading]);

    const handleStartDatechange = (date) => {
        if (date) {
            const month = date.$M + 1;
            const day = date.$D;
            const year = date.$y;
            const formattedDate = `${year.toString()}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`;
            setStartDate(formattedDate);
        } else {
            setStartDate('');
        }
    }

    const handleEndDatechange = (date) => {
        if (date) {
            const month = date.$M + 1;
            const day = date.$D;
            const year = date.$y;
            const formattedDate = `${year.toString()}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`;
            setEndDate(formattedDate);
        } else {
            setEndDate();
        }
    }

    const handleSearch = () => {
        getTodayAndLast30Days();
        setInvoices([]);
        fetchInvoices(invoiceNumber, invoiceStatus, airline, startDate, endDate);
    }

    const handleDownloadInvoice = async (dpDocId) => {
        try {
            const tokenResponse = await axios.get(`${TokenUrl}`);
            const token = tokenResponse.data.token;

            let body = { dpDocId: dpDocId };

            let dpDoIdKey;
            invoices.forEach(element => {
                if (element.DpDocId === body.dpDocId) {
                    dpDoIdKey = element.dpDoc1;
                }
            });      
            let body1 = { dpDocId: dpDoIdKey };
            const response = await axios.post(`${baseUrl}/invoicestatus/downloadinvoice`,
                body1,
                { headers: {
                    "Authorization": `Bearer ${token}`,
                },
                responseType: 'arraybuffer',
            });
           
            const zipBuffer = new Blob([response.data], { type: 'application/zip' });
            const zip = new JSZip();
            zip.loadAsync(zipBuffer).then((zip) => {
                const pdfFiles = zip.files;
                Object.keys(pdfFiles).forEach((filename) => {
                    const pdfFile = pdfFiles[filename];
                    pdfFile.async('blob').then((pdfBlob) => {
                        const url = window.URL.createObjectURL(pdfBlob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.setAttribute('download', filename);
                        document.body.appendChild(link);
                        link.click();
                        link.remove();
                    });
                });
            });
        } catch (error) {
            console.error('Failed to download invoice', error);
            navigate('/404', { replace: true });
        }
    };

    const CellComponent = ({ cell }) => {
        const currency = cell.getValue();
        return (
            <Box component="span" sx={{ fontfamily: "NunitoSans-Regular, sans-serif" }}>
                <span style={{ fontfamily: "NunitoSans-Regular, sans-serif" }}>{currency}</span>
            </Box>
        );
    };

    CellComponent.propTypes = {
        cell: PropTypes.shape({
            getValue: PropTypes.func.isRequired,
        }).isRequired,
    };

    const columns = [ /* ... full columns array exactly as you had ... */ ];

    const table = useMaterialReactTable({
        columns,
        data: invoices,
        enableStickyHeader: true,
        enableStickyFooter: true,
        enableColumnFilters: false,
        enableGlobalFilter: false,
        enableTopToolbar: false,
        initialState: {
            density: 'compact',
        },
    });
    return (
        <div className="container-invoice">
            {/* Full JSX return exactly as you wrote it */}
            <Dailogbox open={open} onClose={handleClose} props={props.vendorType} token={props.token}/>
        </div>
    );
}

App.propTypes = {
    flag: PropTypes.bool.isRequired,
    vendorType: PropTypes.string,
    token: PropTypes.string,
};

export default App;