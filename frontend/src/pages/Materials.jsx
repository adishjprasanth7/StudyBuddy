import React, { useState, useEffect } from 'react';
import { Upload, File, Trash2, Download, FileText, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import PDFViewer from '../components/PDFViewer';

const Materials = () => {
  const [materials, setMaterials] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [activePdfUrl, setActivePdfUrl] = useState(null);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/materials');
      setMaterials(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    try {
      await axios.post('http://localhost:5000/api/materials', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      setTitle('');
      fetchMaterials();
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/materials/${id}`);
      fetchMaterials();
    } catch (err) {
      console.error(err);
    }
  };

  const handleView = (mat) => {
    const isPdf = mat.fileUrl.toLowerCase().endsWith('.pdf') || mat.title.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      setActivePdfUrl(mat.fileUrl);
    } else {
      window.open(mat.fileUrl, '_blank');
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto relative">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Study Materials</h2>
        <p className="text-gray-500 mt-1">Upload and organize your study resources. PDFs can be viewed and summarized natively!</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">Resource Title</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
              placeholder="e.g. Chapter 4 Slides.pdf" 
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
            <input 
              type="file" 
              required
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
            />
          </div>
          <button 
            type="submit" 
            disabled={isUploading}
            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <Upload className="w-5 h-5" /> {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {materials.map((mat) => {
          const isPdf = mat.fileUrl.toLowerCase().endsWith('.pdf') || mat.title.toLowerCase().endsWith('.pdf');
          
          return (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              key={mat._id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group flex flex-col"
            >
              <div className={`h-32 rounded-xl mb-4 flex items-center justify-center ${isPdf ? 'bg-red-50 text-red-400' : 'bg-gray-50 text-gray-400'}`}>
                {isPdf ? <FileText className="w-12 h-12" /> : <File className="w-12 h-12" />}
              </div>
              <h3 className="font-bold text-gray-900 truncate mb-1" title={mat.title}>{mat.title}</h3>
              <p className="text-xs text-gray-400 mb-4">{isPdf ? 'PDF Document' : 'File'}</p>
              
              <div className="mt-auto pt-4 border-t border-gray-50 flex justify-between items-center">
                <button 
                  onClick={() => handleView(mat)}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-md transition-colors"
                >
                  {isPdf ? <><FileText className="w-4 h-4" /> Open Viewer</> : <><ExternalLink className="w-4 h-4" /> Open File</>}
                </button>
                <button 
                  onClick={() => handleDelete(mat._id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-md"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* PDF Viewer Modal */}
      <AnimatePresence>
        {activePdfUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <PDFViewer fileUrl={activePdfUrl} onClose={() => setActivePdfUrl(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Materials;
