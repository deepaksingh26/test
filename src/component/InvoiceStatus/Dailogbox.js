import React ,{ useState, useEffect } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, Button , TextField ,Tooltip } from '@mui/material';
import Box from '@mui/material/Box';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Paper from '@mui/material/Paper';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Alert from '@mui/material/Alert';
import Autocomplete  from '@mui/material/Autocomplete';
import  allCurrency from '../Home/InvoiceUpload.js/currency';
import axios from 'axios';
import BackupOutlinedIcon from '@mui/icons-material/BackupOutlined';
import CloseIcon from '@mui/icons-material/Close';
import PropTypes from 'prop-types';
const Dailogbox = ({ open, onClose , props , token }) => {


  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [emailId, setEmailId] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceCurrency, setInvoiceCurrency] = useState('');
  const [orderId, setOrderId] = useState('');
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [supportingFile, setSupportingFile] = useState([]);
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState('');
  const [freeze , setFreeze] = useState(false);
  const [fileName, setFileName] = useState('');
  const [supportingFileNames, setSupportingFileNames] = useState([]);
  const [cleared, setCleared] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); // New state for success modal
  const [selectedAirline, setSelectedAirline] = useState(null);






  useEffect(() => {
    if (props === 'NO') {
      setFreeze(true);
    } else {
      setFreeze(false);
    }
  }, [props]);

  useEffect(() => {
    if (cleared) {
      const timeout = setTimeout(() => {
        setCleared(false);
      }, 1500);

      return () => clearTimeout(timeout);
    }
    return () => {};
  }, [cleared]);


const handleCloseSuccessModal = () => {
    setShowSuccessModal(false); // Close the success modal
    window.location.reload(); // Reload the page
};
const airlineOptions = [
  { label: 'Air India', value: 1000 },
  { label: 'Air India Express', value: 1100 }
];

  const handleSubmit = async (e) => {
      e.preventDefault();
      const isValid = validateForm();

      if (isValid) {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("FileName", file.name);
          formData.append("InvoiceNumber", invoiceNumber);
          formData.append("InvoiceDate", invoiceDate);
          formData.append("InvoiceAmount", invoiceAmount);
          formData.append("InvoiceCurrency", invoiceCurrency.label);
          formData.append("OrderID", orderId);
          formData.append("EmailID", emailId);
          // formData.append("CompCode", CompCode);
          formData.append("CompCode", selectedAirline?.value);

          if (supportingFile) {
              for (const element of supportingFile) {
                  formData.append(`supportingFile`, element);
              }
          }
         
          try {
              setIsSubmitting(true);
              const backendUrl = process.env.REACT_APP_BASE_URL;
              let { data } = await axios.post(`${backendUrl}/createInvoice/NewInvoice`, formData, {
                  headers: {
                     "Authorization": `Bearer ${token}` ,
                  }
              });
              setResponse(data);
              setIsFormSubmitted(true);
              setShowSuccessModal(true);
              // Reset form state variables
              resetForm();
          } catch (error) {
              console.error('Error submitting form:', error);
              alert('Error while submitting form, Please try again later.');
          }
      } else if (!file) {
           setIsSubmitting(false);
          alert('Please upload a file');
      }
  };

  const validateForm = () => {
    const errors = {};

 if (!invoiceNumber) {
    errors.invoiceNumber = 'Invoice Number is required';
} else if (invoiceNumber.length > 150) {
    errors.invoiceNumber = 'Invoice Number must not exceed 150 characters';
}

    if (!invoiceDate) {
        errors.invoiceDate = 'Invoice Date is required';
    }
    if (emailId && !/^[^@]+@airindia\.com$/.test(emailId)) {
        errors.emailId = 'Enter Air India POC Email ID ';
    }
    if (!invoiceAmount) {
        errors.invoiceAmount = 'Invoice Amount is required';
    }
    if (!invoiceCurrency) {
        errors.invoiceCurrency = 'Invoice Currency is required';
    }
    if (!orderId) {
       console.log("test");
    } else if (!/^[a-zA-Z0-9]{1,11}$/.test(orderId)) {
        errors.orderId = 'Invalid Order IDs';
    }
    if (!file) {
        errors.file = 'File is required';
    }
    if (!supportingFile) {
        errors.file = 'Supporting File is required';
    }
   
    setErrors(errors); // Update errors state
    return Object.keys(errors).length === 0; // Return true if no errors
};

    const resetForm = () => {
      setInvoiceNumber('');
      setInvoiceDate('');
      setEmailId('');
      setInvoiceAmount('');
      setInvoiceCurrency('');
      setOrderId('');
      setFile(null);
      setSupportingFile([]);
      setErrors({});
      setSupportingFileNames([]);
      setIsFormSubmitted(false);
   };


   const handleInvoiceChange = (date) => {
 if (date) { // Check if date is not null
    const month = date.$M + 1; // Add 1 because months are 0-based
    const day = date.$D;
    const year = date.$y; // Get the year
    const formattedDate = `${year.toString()}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`;
    setInvoiceDate(formattedDate);
 } else {
   // If date is null (cleared), you can reset the invoiceDate state
    setInvoiceDate('');
 }
};


    const handleFileChange = (event) => {
      const files = event.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type !== 'application/pdf') {
          setErrors({ file: 'Only PDF files are allowed' });
          alert('Only pdf files are allowed.');
          setFile(null);
          setFileName(''); // Reset file name on error
        } else if (file.size > 5 * 1024 * 1024) {
          setErrors({ file: 'File size should be less than 5 MB' });
          alert('File is more than 5 MB');
          setFile(null);
          setFileName(''); // Reset file name on error
        } else {
          setFile(file);
          setFileName(file.name); // Set the file name
        }
      }
    };

    const handleDeleteFile = () => {
      setFile(null);
      setFileName(''); // Reset the file name when deleted
    };

    const handleDeleteSupportingFile = (index) => {
      const updatedFiles = [...supportingFileNames];
      updatedFiles.splice(index, 1);
      setSupportingFileNames(updatedFiles);
   
      const updatedSupportingFiles = [...supportingFile];
      updatedSupportingFiles.splice(index, 1);
      setSupportingFile(updatedSupportingFiles);
    };

    const handleSupportingFileChange = (event) => {
      const files = event.target.files;
   
      if (files && files.length > 0) {
     
        let errorMessages = [];
        let totalSize = 0;

        if(files.length>10){
        errorMessages.push('Dear user, More than 10 supporting files are not allowed. Please upload again');
        }

        const allowedExtensions = ['pdf', 'png', 'jpeg', 'eml' ,'xlsx'];
   
        const validationResults = [...files].map((file) => {
          totalSize += file.size; // Accumulate total size
   
          // Check file type
          const fileExtension = file.name.split('.').pop().toLowerCase();
          if (!allowedExtensions.includes(fileExtension)) {
            return `File type ${fileExtension} is not allowed. Allowed types: ${allowedExtensions.join(', ')}`;
          }
   
          // Check file size
          if (file.size > 25 * 1024 * 1024) {
            return 'File size should be less than 25 MB for supporting documents';
          } else {
            return null; // Valid file
          }
        });
   
        // Check if total size exceeds 25 MB
        if (totalSize > 25 * 1024 * 1024) {
          errorMessages.push('Total size of all supporting documents should not exceed 25 MB');
        }
   
        // Filter out any null values (validations that passed)
        errorMessages = [...errorMessages, ...validationResults.filter((message) => message !== null)];
   
        if (errorMessages.length > 0) {
          setErrors({ supportingFile: errorMessages.join(', ') });
          alert(errorMessages.join(', '));
          setSupportingFile([]); // Clear the supporting files if there's an error
          setSupportingFileNames([]); // Clear the names if there's an error
        } else {
          setSupportingFile(files); // Set the valid supporting files
          setSupportingFileNames(Array.from(files).map(file => file.name)); // Set the names of the valid supporting files
        }
      }
    };
   
  return (
    <Dialog open={open} onClose={onClose}  sx={{ '& .MuiDialog-paper': { width: '70%',  } }}>
      <DialogTitle>
        <h3 className='invoice_submission_form_heading'>
           Invoice Submission Form
         </h3>
      </DialogTitle>
      <DialogContent>
      <div className='input_fields_master'>
     <Paper elevation={1} sx={{ padding: 2, borderRadius: 4 , backgroundColor: 'transparent' }}>
     <div className='header_invoice_upload' style={{paddingBottom:'1rem', color:'#ba0e29'}}>
         <p>
         Please fill the details below
         </p>
         </div>
      <form>
         <Box sx={{ display: 'flex', flexDirection: 'column',  }}>
           <div className='text_input_row' style={{ display:'flex' , justifyContent:'space-between', paddingBottom:'1rem'}}  >
             <TextField
               // style={{ paddingLeft: '0.5rem' }}
             
               label={<span> Invoice Number <span style={{ color: 'red' }}>*</span></span>}
               value={invoiceNumber}
               onChange={(event) => setInvoiceNumber(event.target.value)}
               error={!!errors.invoiceNumber}  
               helperText={errors.invoiceNumber}
             />
           <div>
         <Box sx={{ width: 222 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}
       
          error={!!errors.invoiceDate}
          helperText={errors.invoiceDate}>
          <DatePicker slotProps={{
              field: { clearable: true, onClear: () => setCleared(true) },
            }} label={<span> Invoice Date <span style={{ color: 'red' }}>*</span></span>}
            format='DD/MM/YYYY'
          onChange={handleInvoiceChange} />
          </LocalizationProvider>
        </Box>
   

   {errors.invoiceDate && (
     <p className='error_handling_class'>
       <span style={{
         color: 'red',
         fontWeight: '400',
         lineHeight: '1.66',
         letterSpacing: '0.03333em',
         textAlign: 'left',
         margin: '3px 14px 0px'
       }}>
         {errors.invoiceDate}
       </span>
     </p>
   )}
</div>
           
           </div>
           <div className='text_input_row' style={{ display:'flex' , justifyContent:'space-between',paddingBottom:'1rem'}}>
              <div className='currecy_div_set'>
               <Autocomplete
                 sx={{ width: 222 }}
                 disablePortal
                 options={allCurrency}
                 value={invoiceCurrency}
                 onChange={(event, value) => setInvoiceCurrency(value)}
                 renderInput={(params) => (
                   <TextField
                     {...params}
                     label={<span> Invoice Currency <span style={{ color: 'red' }}>*</span></span>}
                     error={!!errors.invoiceCurrency}
                     helperText={errors.invoiceCurrency}
                   />
                 )}
               />
               </div>
             <TextField
               label={<span> Total Invoice Amount (incl. Tax)<span style={{ color: 'red' }}>*</span></span>}
               value={invoiceAmount}
               onChange={(event) => setInvoiceAmount(event.target.value)}
               error={!!errors.invoiceAmount}
               helperText={errors.invoiceAmount}
             />
           </div>
           <div className='text_input_row' style={{ display:'flex' , justifyContent:'space-between', paddingBottom:'1rem'}}>
         
           <Autocomplete
  sx={{ width: 222 }}
  disablePortal
  options={airlineOptions}
  getOptionLabel={(option) => option.label}
  value={selectedAirline}
  onChange={(event, value) => setSelectedAirline(value)}
  renderInput={(params) => (
    <TextField
      {...params}
      label={<span> Airline Selection <span style={{ color: 'red' }}>*</span></span>}
      error={!!errors.selectedAirline}
      helperText={errors.selectedAirline}
    />
  )}
/>

           <Tooltip title="Enter the AMOS order ID" arrow>
            <span>
            <TextField
               label={<span> Order ID </span>}
               value={orderId}
               onChange={(event) => setOrderId(event.target.value)}
               disabled ={freeze}
             />
            </span>
           </Tooltip>
           </div>
           <div className='text_input_row' style={{width: '100%' , paddingBottom:'1rem'}}>
           <TextField
               style={{width:'-webkit-fill-available'}}
               label={<span> AI Point of Contact Email </span>}
               value={emailId}
               onChange={(event) => setEmailId(event.target.value)}
               error={!!errors.emailId}
               helperText={errors.emailId}
             />
           </div>
           
        <div className='upload_file_container'>
         
           <div className='upload_field_section'>
           <label htmlFor="contained-button-file">
           <input
             accept=".pdf"
             id="contained-button-file"
             type="file"
             onChange={handleFileChange}
            className='test_supp_docs_display'
            hidden
           />
           <div className='file_upl_algn'>           
           <BackupOutlinedIcon/>
           <p>Browse File</p>
           <p className='tst_fnt_sz_ai'>Supported File:PDF</p>
           </div>
            </label>
           </div>

           <div className='upload_field_section' style={{marginLeft:'5px'}}>
    <label className='cont_buttn_fillle'>
    <input
  accept="file"
  id="contained-button-file-supporting"
  type="file"
  onChange={handleSupportingFileChange}
  multiple
  style={{ display: 'none' }}
/>
        <div className='file_upl_algn'>
            <BackupOutlinedIcon />
            <p>Browse Supporting Files</p>
            <p className='tst_fnt_sz_ai'>Supported File:PDF,PNG,EML,JPEG,XLSX</p>
        </div>
    </label>
</div>
           </div>
           <div>
           {isFormSubmitted && (
         <Alert severity="success">
            {response}
         </Alert>
       )}
            {fileName && (
                  <div className='uploaded_file_info'>
                    <p>Uploaded Invoice File: {fileName}</p>
                    <CloseIcon size='small'onClick={handleDeleteFile}/>
                  </div>
                )}
                <div>
 {supportingFileNames.length > 0 && (
    <div className='uploaded_file_info'>
      <p>Uploaded Supporting Files:</p>
      {supportingFileNames.map((name, index) => (
        <div key={index} className='supporting_file_item'>
          <p>{name}</p>
          <CloseIcon size='small' onClick={() => handleDeleteSupportingFile(index)} />
        </div>
      ))}
    </div>
  )}
</div>
              </div>
         
         </Box>
       </form>
       </Paper>

     </div>

      </DialogContent>
      <DialogActions>
    <Button style={{ border: '1px solid #ba0e29', color: '#ba0e29' }} onClick={onClose}>
        Cancel
    </Button>
    <Button
        style={{
            backgroundColor: isSubmitting ? '#cccccc' : '#ba0e29', // Change color when submitting
            color: isSubmitting ? '#666666' : '#ffffff' // Change text color when submitting
        }}
        onClick={handleSubmit}
        type="submit"
        disabled={isSubmitting}
    >
        <span>Submit</span>
    </Button>
</DialogActions>
<Dialog open={showSuccessModal} onClose={handleCloseSuccessModal}>
    <DialogTitle>Congratulations</DialogTitle>
    <DialogContent>
        <Alert severity="success">
          {response}
        </Alert>
    </DialogContent>
    <DialogActions>
        <Button onClick={handleCloseSuccessModal} color="primary">
          Close
        </Button>
    </DialogActions>
</Dialog>
    </Dialog>
  );
};

// Define prop types
Dailogbox.propTypes = {
  open: PropTypes.bool.isRequired, // Expecting a boolean
  onClose: PropTypes.func.isRequired, // Expecting a function
  props: PropTypes.string, // Expecting a string (you might want to be more specific)
  token: PropTypes.string.isRequired, // Expecting a string
};

export default Dailogbox;